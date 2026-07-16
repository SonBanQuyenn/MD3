import React, { useEffect, useState } from 'react'
import { Apis } from '../../../../apis'
import { useLocation, useSearchParams } from 'react-router'
import { UrlUtil } from '../../../../utils/url.util'
import { Table, Tag } from 'antd'
import type { User } from '../../../../interfaces/user.interface'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import { current } from '@reduxjs/toolkit'
import { hashSync } from 'bcryptjs'

export default function UserMg() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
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

  useEffect(() => {
    let { page, search } = UrlUtil.parseQuery(location.search)
    page = isNaN(+page) ? "1" : page

    Apis.user.findList(page)
      .then((res) => {
        setPagination({
          ...pagination,
          total: res.items,
          current: +page,
        })
        setUserList(res.data)
        setLastPage(res.last)
      })
  }, [location.search])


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

      const newParams = new URLSearchParams(searchParams);
      newParams.set('page', `${newPagination.current}`);
      setSearchParams(newParams);
    }, 300);
  };
  return (
    <div className="w-full h-full flex flex-col">
      <button onClick={() => {

        let password = prompt("nhập pass");
        let email = prompt("nhập email")
        let username = prompt("nhập username")

        if (password && email && username) {
          Apis.user.create({
            email: email,
            password: hashSync(password, 10),
            username: username
          }).then(res => {
            if (pagination.total) {
              let targetPage = pagination.total % 3 != 0 ? lastPage : lastPage + 1;
              const newParams = new URLSearchParams(searchParams);
              newParams.set('page', `${targetPage}`);
              setSearchParams(newParams);
            }
          })
        }



      }}>Create New</button>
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
    </div>
  )
}
