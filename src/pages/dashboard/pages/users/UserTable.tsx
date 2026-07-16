import React, { useState } from 'react';
import { Table, Tag } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';

// Interface đầu vào của bạn
export interface User {
  id: string;
  username: string;
  password?: string; // Đánh dấu optional hoặc giữ nguyên, chúng ta sẽ không đưa cột này vào Columns
  email: string;
  isMaster: boolean;
}

// Dữ liệu mẫu (Mock Data) để hiển thị thử nghiệm
const mockUsers: User[] = Array.from({ length: 50 }, (_, index) => ({
  id: `USR-${1000 + index}`,
  username: `user_test_${index + 1}`,
  password: `hashed_password_${index}`, // Sẽ không được render ra table
  email: `user${index + 1}@gmail.com`,
  isMaster: index % 8 === 0, // Cứ mỗi 8 user sẽ có 1 Master
}));

export default function UserTable() {
  const [data, setData] = useState<User[]>(mockUsers);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: mockUsers.length,
    showSizeChanger: true,
    pageSizeOptions: ['5', '10', '20', '50'],
    showTotal: (total) => `Tổng số: ${total} người dùng`,
  });

  // Định nghĩa các cột cho Table (Không chứa thuộc tính "password")
  const columns: ColumnsType<User> = [
    {
      title: 'Mã số (ID)',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (text) => <span className="font-semibold text-gray-700">{text}</span>,
    },
    {
      title: 'Tên tài khoản',
      dataIndex: 'username',
      key: 'username',
      sorter: (a, b) => a.username.localeCompare(b.username),
    },
    {
      title: 'Địa chỉ Email',
      dataIndex: 'email',
      key: 'email',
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
        <Tag color={isMaster ? 'geekblue' : 'gray'} className="px-3 py-0.5 font-medium rounded-full">
          {isMaster ? 'Master' : 'Normal'}
        </Tag>
      ),
    },
  ];

  // Xử lý khi thay đổi trang, số lượng hiển thị (pageSize) hoặc bộ lọc
  const handleTableChange = (
    newPagination: TablePaginationConfig,
    filters: any,
    sorter: any
  ) => {
    setLoading(true);
    
    // Giả lập hiệu ứng loading khi đổi trang
    setTimeout(() => {
      setPagination(newPagination);
      setLoading(false);
    }, 300);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
      <Table<User>
        columns={columns}
        dataSource={data}
        rowKey={(record) => record.id} // Sử dụng trường "id" làm React Key duy nhất
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        className="custom-antd-table"
        bordered={false}
      />
    </div>
  );
}