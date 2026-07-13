###
- tạo userstore -> 
-> vừa load app -> check token 
1/ có -> giải token -> đúng -> lấy userId -> call tiếp jsob server -> data 
2/ chưa -> đá qua trang auth

-> Khi có data -> set vào userstore

-> khi userstore có data và hoàn tất load api -> cho phép vào dashboard
_, ngược lại -> đá về auth


async thunk -> user get profile thunk -> chạy ngay khi store khởi tạo -> và trong user slice -> extra reducer -> check fullfiled  /   reject  để tạo ra
state user tương ứng