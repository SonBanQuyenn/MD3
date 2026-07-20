import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Apis } from '../../../../apis'
import { useLocation, useSearchParams } from 'react-router'
import { UrlUtil } from '../../../../utils/url.util'
import { Table, Tag, Button, Modal, Form, Input, Popconfirm, message, Switch, Avatar } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { User } from '../../../../interfaces/user.interface'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { StoreType } from '../../../../stores'
import { hashSync } from 'bcryptjs'

// Dữ liệu form dùng chung cho Create & Edit
interface UserFormValues {
  username: string
  email: string
  password?: string
  isMaster?: boolean
}

export default function UserMg() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tài khoản đang đăng nhập — chỉ Master mới được Thêm/Sửa/Xóa, còn lại (thành viên thường) chỉ xem
  const currentUser = useSelector((s: StoreType) => s.userStore).data;
  const canManage = !!currentUser?.isMaster;

  const [loading, setLoading] = useState<boolean>(false);
  const [userList, setUserList] = useState<User[]>([])
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 3,
    total: 0,
    showSizeChanger: true,
    pageSizeOptions: ['5', '10', '20', '50'],
    showTotal: (total) => `Tổng số: ${total} người dùng`
  });
  const [lastPage, setLastPage] = useState(0)

  // ----- Modal Create/Edit -----
  const [form] = Form.useForm<UserFormValues>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchList = () => {
    let { page } = UrlUtil.parseQuery(location.search)
    page = isNaN(+page) ? "1" : page

    setLoading(true);
    Apis.user.findList(page)
      .then((res) => {
        setPagination((prev) => ({
          ...prev,
          total: res.items,
          current: +page,
        }))
        setUserList(res.data)
        setLastPage(res.last)
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchList()
  }, [location.search])

  const baseColumns: ColumnsType<User> = [
    {
      title: 'Mã số (ID)',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (text) => <span className="font-semibold text-gray-700">{text}</span>,
    },
    {
      title: 'Người dùng',
      key: 'username',
      dataIndex: 'username',
      sorter: (a, b) => a.username.localeCompare(b.username),
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar className="bg-blue-100 text-blue-600 font-semibold flex-shrink-0" icon={<UserOutlined />} />
          <div>
            <p className="text-sm font-semibold text-gray-800 m-0">{record.username}</p>
            <p className="text-xs text-gray-400 m-0">{record.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Vai trò',
      dataIndex: 'isMaster',
      key: 'isMaster',
      width: 150,
      filters: [
        { text: 'Master', value: true },
        { text: 'Thành viên thường', value: false },
      ],
      onFilter: (value, record) => record.isMaster === value,
      render: (isMaster: boolean) => (
        <Tag color={isMaster ? 'geekblue' : 'default'} className="px-3 py-0.5 font-medium rounded-full">
          {isMaster ? 'Master' : 'Thành viên'}
        </Tag>
      ),
    },
  ];

  const columns: ColumnsType<User> = canManage
    ? [
      ...baseColumns,
      {
        title: 'Thao tác',
        key: 'actions',
        width: 120,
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
              title="Xóa người dùng"
              description={`Bạn có chắc muốn xóa "${record.username}"?`}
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

  const handleTableChange = (
    newPagination: TablePaginationConfig,
    filters: any,
    sorter: any
  ) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', `${newPagination.current}`);
    setSearchParams(newParams);
  };

  const openCreateModal = () => {
    if (!canManage) return; // chan mo modal neu khong phai master
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (record: User) => {
    if (!canManage) return;
    setEditingUser(record);
    form.setFieldsValue({
      username: record.username,
      email: record.email,
      isMaster: record.isMaster,
      password: '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    if (!canManage) return;

    let values: UserFormValues;
    try {
      values = await form.validateFields();
    } catch (err) {
      return; 
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        const payload: Partial<UserFormValues> = {
          username: values.username,
          email: values.email,
          isMaster: values.isMaster,
        };
        if (values.password) {
          payload.password = hashSync(values.password, 10);
        }

        const result = await Apis.user.update(editingUser.id, payload);
        if (!result) return; // UserApi.update tu hien message.error

        message.success('Cập nhật người dùng thành công');

        setModalOpen(false);
        form.resetFields();
        setEditingUser(null);
        fetchList();
        return;
      }

      const result = await Apis.user.create({
        username: values.username,
        email: values.email,
        password: hashSync(values.password as string, 10),
      });
      if (!result) return; // THEM MESSAGE ERROR TU API

      message.success('Tạo người dùng thành công');

      setModalOpen(false);
      form.resetFields();
      setEditingUser(null);

      // nhay sang trang cuoi cung de hien thi user moi tao
      const pageSize = pagination.pageSize || 3;
      const total = pagination.total || 0;
      const targetPage = total % pageSize !== 0 ? lastPage : lastPage + 1;

      const newParams = new URLSearchParams(searchParams);
      if (newParams.get('page') === `${targetPage}`) {
        fetchList();
      } else {
        newParams.set('page', `${targetPage}`);
        setSearchParams(newParams);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record: User) => {
    if (!canManage) return;

    const ok = await Apis.user.delete(record.id);
    if (!ok) return; // UserApi.delete tu hien message.error

    message.success(`Đã xóa "${record.username}"`);

    // neu xoa user duy nhat o trang cuoi cung, thi tu dong lui ve trang truoc do
    const isLastItemOnPage = userList.length === 1 && (pagination.current || 1) > 1;
    if (isLastItemOnPage) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('page', `${(pagination.current || 1) - 1}`);
      setSearchParams(newParams);
    } else {
      fetchList();
    }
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
            Thêm người dùng
          </Button>
        </div>
      )}

      {/* Thẻ div cha này phải có kích thước xác định, ví dụ h-[600px] hoặc h-screen hoặc h-full */}
      <Table<User>
        columns={columns}
        dataSource={userList}
        rowKey={(record) => record.id}
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        className="custom-antd-table w-full flex-1" // w-full để rộng 100%, flex-1 để tự động lấp đầy chiều cao của thẻ cha
        bordered={false}
        // Thuộc tính scroll cực kỳ quan trọng để khống chế chiều cao của body table
        scroll={{
          x: 'max-content', // Hỗ trợ cuộn ngang tự động nếu màn hình quá nhỏ so với các cột
          y: 'calc(100% - 120px)' // Lấy 100% chiều cao trừ đi khoảng trống dành cho Header và Pagination
        }}
      />

      {/* MODAL CREATE / EDIT — chỉ render logic khi Master, nhưng để component đơn giản thì cứ giữ trong JSX, canManage đã chặn từ gốc (nút mở modal không hiện) */}
      {canManage && (
        <Modal
          title={editingUser ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
          open={modalOpen}
          onCancel={closeModal}
          onOk={handleSubmit}
          confirmLoading={submitting}
          okText={editingUser ? 'Lưu thay đổi' : 'Tạo mới'}
          cancelText="Hủy"
          destroyOnHidden
        >
          <Form form={form} layout="vertical" className="mt-4" preserve={false}>
            <Form.Item
              label="Tên tài khoản"
              name="username"
              rules={[{ required: true, message: 'Vui lòng nhập tên tài khoản' }]}
            >
              <Input placeholder="vd: nguyenvana" autoComplete="off" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email' },
                { type: 'email', message: 'Email không hợp lệ' },
              ]}
            >
              <Input placeholder="vd: [email protected]" autoComplete="off" />
            </Form.Item>

            <Form.Item
              label={editingUser ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu'}
              name="password"
              rules={editingUser ? [] : [{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password placeholder="••••••••" autoComplete="new-password" />
            </Form.Item>

            {editingUser && (
              <Form.Item label="Quyền Master" name="isMaster" valuePropName="checked">
                <Switch />
              </Form.Item>
            )}
          </Form>
        </Modal>
      )}
    </div>
  )
}