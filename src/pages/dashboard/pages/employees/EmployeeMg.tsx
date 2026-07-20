import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Apis } from '../../../../apis'
import { Table, Tag, Button, Modal, Form, Input, Select, Switch, Popconfirm, message, Avatar } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  ManOutlined,
  WomanOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { Employee, Gender } from '../../../../interfaces/employee.inteface'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { StoreType } from '../../../../stores'

// Dữ liệu form dùng chung cho Create & Edit
interface EmployeeFormValues {
  name: string
  phoneNumber: string
  address: string
  gender: Gender
  isActive: boolean
}

const GENDER_LABEL: Record<Gender, string> = {
  male: 'Nam',
  female: 'Nữ',
  other: 'Khác',
};

const GENDER_ICON: Record<Gender, React.ReactNode> = {
  male: <ManOutlined />,
  female: <WomanOutlined />,
  other: <UserOutlined />,
};

// Avatar màu theo giới tính để dễ nhận diện trong danh sách
const GENDER_AVATAR_STYLE: Record<Gender, { bg: string; text: string }> = {
  male: { bg: 'bg-blue-100', text: 'text-blue-600' },
  female: { bg: 'bg-pink-100', text: 'text-pink-600' },
  other: { bg: 'bg-gray-100', text: 'text-gray-600' },
};

// Lấy "tất cả" record trong 1 lần gọi (per_page lớn) để search/paginate hoàn toàn ở client.
// json-server v1 không hỗ trợ full-text search (q=) như bản cũ nên không thể dựa vào server để lọc.
const FETCH_ALL_PAGE_SIZE = "1000";

export default function EmployeeMg() {
  // Tài khoản đang đăng nhập — chỉ Master mới được Thêm/Sửa/Xóa, còn lại (thành viên thường) chỉ xem
  const currentUser = useSelector((s: StoreType) => s.userStore).data;
  const canManage = !!currentUser?.isMaster;

  const [loading, setLoading] = useState<boolean>(false);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([])
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 3,
    total: 0,
    showSizeChanger: true,
    pageSizeOptions: ['5', '10', '20', '50'],
    showTotal: (total) => `Tổng số: ${total} nhân viên`
  });

  // ----- Modal Create/Edit -----
  const [form] = Form.useForm<EmployeeFormValues>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Tải toàn bộ danh sách nhân viên; trả về mảng vừa tải để có thể dùng ngay (vd: tính trang cuối sau khi tạo mới)
  const fetchAll = (): Promise<Employee[]> => {
    setLoading(true);
    return Apis.employee.findList("1", undefined, FETCH_ALL_PAGE_SIZE)
      .then((res) => {
        const data = res.data || [];
        setAllEmployees(data);
        return data;
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchAll()
  }, [])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, total: allEmployees.length }));
  }, [allEmployees.length]);

  // Cắt đúng trang hiện tại từ danh sách
  const pagedEmployees = useMemo(() => {
    const pageSize = pagination.pageSize || 3;
    const current = pagination.current || 1;
    const start = (current - 1) * pageSize;
    return allEmployees.slice(start, start + pageSize);
  }, [allEmployees, pagination.pageSize, pagination.current]);

  const baseColumns: ColumnsType<Employee> = [
    {
      title: 'Mã số',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      render: (text) => <span className="font-semibold text-gray-400 text-xs">#{text}</span>,
    },
    {
      title: 'Nhân viên',
      key: 'name',
      dataIndex: 'name',
      width: 200,
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => {
        const style = GENDER_AVATAR_STYLE[record.gender] || GENDER_AVATAR_STYLE.other;
        return (
          <div className="flex items-center gap-3">
            <Avatar className={`${style.bg} ${style.text} font-semibold flex-shrink-0`}>
              {record.name?.trim()?.[0]?.toUpperCase() || '?'}
            </Avatar>
            <p className="text-sm font-semibold text-gray-800 m-0 truncate">{record.name}</p>
          </div>
        );
      },
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      width: 160,
      render: (phoneNumber: string) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <PhoneOutlined className="text-gray-400" />
          <span>{phoneNumber}</span>
        </div>
      ),
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      width: 200,
      render: (address: string) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <EnvironmentOutlined className="text-gray-400" />
          <span className="truncate">{address}</span>
        </div>
      ),
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      width: 120,
      filters: [
        { text: 'Nam', value: 'male' },
        { text: 'Nữ', value: 'female' },
        { text: 'Khác', value: 'other' },
      ],
      onFilter: (value, record) => record.gender === value,
      render: (gender: Gender) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-gray-700">
          {GENDER_ICON[gender] || GENDER_ICON.other}
          {GENDER_LABEL[gender] || 'Khác'}
        </span>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      filters: [
        { text: 'Đang làm việc', value: true },
        { text: 'Đã nghỉ việc', value: false },
      ],
      onFilter: (value, record) => record.isActive === value,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'default'} className="px-3 py-0.5 font-medium rounded-full">
          {isActive ? 'Đang làm việc' : 'Đã nghỉ việc'}
        </Tag>
      ),
    },
  ];

  // Chỉ Master mới thấy cột Thao tác (Sửa/Xóa)
  const columns: ColumnsType<Employee> = canManage
    ? [
      ...baseColumns,
      {
        title: 'Thao tác',
        key: 'actions',
        width: 110,
        fixed: 'right',
        align: 'center',
        render: (_, record) => (
          <div className="flex items-center justify-center gap-1">
            <Button
              type="text"
              icon={<EditOutlined />}
              className="text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
              onClick={() => openEditModal(record)}
            />
            <Popconfirm
              title="Xóa nhân viên"
              description={`Bạn có chắc muốn xóa "${record.name}"?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(record)}
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
              />
            </Popconfirm>
          </div>
        ),
      },
    ]
    : baseColumns;

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // ----- Create / Edit modal -----
  const openCreateModal = () => {
    if (!canManage) return; // phòng hờ, phòng trường hợp bị gọi dù nút đã ẩn
    setEditingEmployee(null);
    form.resetFields();
    form.setFieldsValue({ gender: 'male', isActive: true });
    setModalOpen(true);
  };

  const openEditModal = (record: Employee) => {
    if (!canManage) return;
    setEditingEmployee(record);
    form.setFieldsValue({
      name: record.name,
      phoneNumber: record.phoneNumber,
      address: record.address,
      gender: record.gender,
      isActive: record.isActive,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingEmployee(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    if (!canManage) return;

    let values: EmployeeFormValues;
    try {
      values = await form.validateFields();
    } catch (err) {
      return; // lỗi validate form, không cần toast
    }

    setSubmitting(true);
    try {
      if (editingEmployee) {
        // ----- Cập nhật -----
        const result = await Apis.employee.update(editingEmployee.id, values);
        if (!result) return; // EmployeeApi.update đã tự hiện message.error

        message.success('Cập nhật nhân viên thành công');

        setModalOpen(false);
        form.resetFields();
        setEditingEmployee(null);
        fetchAll();
        return;
      }

      // ----- Tạo mới -----
      const result = await Apis.employee.create(values);
      if (!result) return; // EmployeeApi.create đã tự hiện message.error

      message.success('Tạo nhân viên thành công');

      setModalOpen(false);
      form.resetFields();
      setEditingEmployee(null);

      // Nhảy tới trang chứa nhân viên vừa tạo (cuối danh sách)
      const updatedList = await fetchAll();
      const pageSize = pagination.pageSize || 3;
      const targetPage = Math.max(1, Math.ceil(updatedList.length / pageSize));
      setPagination((prev) => ({ ...prev, current: targetPage, total: updatedList.length }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record: Employee) => {
    if (!canManage) return;

    const ok = await Apis.employee.delete(record.id);
    if (!ok) return; // EmployeeApi.delete đã tự hiện message.error

    message.success(`Đã xóa "${record.name}"`);

    const updatedList = await fetchAll();
    const pageSize = pagination.pageSize || 3;
    const maxPage = Math.max(1, Math.ceil(updatedList.length / pageSize));

    setPagination((prev) => ({
      ...prev,
      current: Math.min(prev.current || 1, maxPage),
      total: updatedList.length,
    }));
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* TOOLBAR — chỉ Master mới thấy nút Thêm */}
      {canManage && (
        <div className="flex items-center justify-end gap-4 mb-6 flex-wrap">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
            className="!bg-blue-600 hover:!bg-blue-700 !rounded-xl !h-10 !px-5 !font-semibold !border-none"
          >
            Thêm nhân viên
          </Button>
        </div>
      )}

      {/* Thẻ div cha này phải có kích thước xác định, ví dụ h-[600px] hoặc h-screen hoặc h-full */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm flex-1 flex flex-col overflow-hidden">
        <Table<Employee>
          columns={columns}
          dataSource={pagedEmployees}
          rowKey={(record) => record.id}
          pagination={pagination}
          loading={loading}
          onChange={handleTableChange}
          className="custom-antd-table w-full flex-1"
          bordered={false}
          rowClassName={() => 'hover:bg-gray-50'}
          scroll={{
            x: 'max-content',
            y: 'calc(100% - 120px)'
          }}
        />
      </div>

      {/* MODAL CREATE / EDIT — chỉ Master mới cần, nút mở modal đã ẩn với thành viên thường */}
      {canManage && (
        <Modal
          title={editingEmployee ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
          open={modalOpen}
          onCancel={closeModal}
          onOk={handleSubmit}
          confirmLoading={submitting}
          okText={editingEmployee ? 'Lưu thay đổi' : 'Tạo mới'}
          cancelText="Hủy"
          destroyOnHidden
        >
          <Form form={form} layout="vertical" className="mt-4" preserve={false}>
            <Form.Item
              label="Họ và tên"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
            >
              <Input placeholder="vd: Nguyễn Văn A" autoComplete="off" />
            </Form.Item>

            <Form.Item
              label="Số điện thoại"
              name="phoneNumber"
              rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
            >
              <Input placeholder="vd: 0901234567" autoComplete="off" />
            </Form.Item>

            <Form.Item
              label="Địa chỉ"
              name="address"
              rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
            >
              <Input placeholder="vd: TP. Hồ Chí Minh" autoComplete="off" />
            </Form.Item>

            <Form.Item
              label="Giới tính"
              name="gender"
              rules={[{ required: true, message: 'Vui lòng chọn giới tính' }]}
            >
              <Select
                options={[
                  { label: 'Nam', value: 'male' },
                  { label: 'Nữ', value: 'female' },
                  { label: 'Khác', value: 'other' },
                ]}
              />
            </Form.Item>

            <Form.Item label="Đang làm việc" name="isActive" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </div>
  )
}