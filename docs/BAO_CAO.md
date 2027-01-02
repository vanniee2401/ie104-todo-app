# Báo cáo bài thực hành CI/CD với GitHub Actions, Vercel và giám sát ứng dụng

## Thông tin

| Mục | Nội dung |
| --- | --- |
| Họ tên | Nguyễn Ngọc Tường Vân |
| Mã số sinh viên | 24521981 |
| Repo GitHub | https://github.com/vanniee2401/ie104-todo-app |
| Website production | https://ie104-todo-app.vercel.app |

## Phần 1: website và test

| Mức | File | Số test |
| --- | --- | --- |
| Unit | `src/lib/todo.test.js` | 21 |
| Giao diện | `src/App.test.jsx`, `src/App.analytics.test.jsx` | 9 |
| E2E | `e2e/todo.spec.js` | 5 |

Unit test có đủ giá trị biên của tên công việc: 0, 1, 100 và 101 ký tự. Logic danh sách nằm trong các hàm thuần ở `src/lib/todo.js`, tách khỏi giao diện ở `src/App.jsx`.

Kết quả chạy trên máy cá nhân (Windows, Node 24.24.0). Ảnh được chụp trước [PR #10](https://github.com/vanniee2401/ie104-todo-app/pull/10), PR này thêm 4 unit test và thay 1 test E2E:

![26 test của npm test đều qua](images/p1-npm-test.png)

![5 test E2E đều qua](images/p1-e2e.png)

## Phần 2: GitHub Actions

- Workflow xanh trên `main`: [lần chạy đầu tiên](https://github.com/vanniee2401/ie104-todo-app/actions/runs/53110191322), cả `unit-and-build` và `e2e` đều qua.
- Pull request bị CI báo đỏ: [#1](https://github.com/vanniee2401/ie104-todo-app/pull/1), [log của job `unit-and-build`](https://github.com/vanniee2401/ie104-todo-app/actions/runs/53110235226/job/164462305362). PR này được mở lại thành [#9](https://github.com/vanniee2401/ie104-todo-app/pull/9) để chụp ảnh, rồi đóng mà không merge.

Trên nhánh `thu-loi`, test "thêm việc mới và cập nhật bộ đếm" bị cố ý đổi từ "Còn 1 việc" thành "Còn 2 việc". Log chỉ đúng dòng sai:

```text
FAIL src/App.test.jsx > thêm việc mới và cập nhật bộ đếm
TestingLibraryElementError: Unable to find an element with the text: Còn 2 việc.
 ❯ src/App.test.jsx:19:17
Tests  1 failed | 15 passed (16)
```

Job `e2e` bị bỏ qua vì có `needs: unit-and-build`.

Workflow xanh trên `main`:

![Hai job unit-and-build và e2e đều xanh](images/p2-ci-xanh.png)

Log của PR #9, dòng báo lỗi và vị trí test sai:

![Log báo không tìm thấy chữ Còn 2 việc](images/p2-ci-do.png)

![Log chỉ tới src/App.test.jsx dòng 19](images/p2-ci-do-vi-tri.png)

## Phần 3: pull request và bảo vệ nhánh main

Quy tắc cho `main`: bắt buộc qua pull request (0 người duyệt), bắt buộc `unit-and-build` và `e2e` phải qua, nhánh phải cập nhật với `main` trước khi merge.

Pull request đã merge:

| PR | Nội dung | Test kèm theo |
| --- | --- | --- |
| [#2](https://github.com/vanniee2401/ie104-todo-app/pull/2) | F3: xóa công việc | 2 unit, 1 giao diện |
| [#3](https://github.com/vanniee2401/ie104-todo-app/pull/3) | F4: lọc công việc | 3 unit, 1 giao diện, 1 E2E |
| [#4](https://github.com/vanniee2401/ie104-todo-app/pull/4) | Đổi tiêu đề trang | 1 E2E |
| [#5](https://github.com/vanniee2401/ie104-todo-app/pull/5) | Theo dõi lỗi bằng Crashlytics (đã gỡ ở #10 vì không dùng) | 1 E2E |
| [#6](https://github.com/vanniee2401/ie104-todo-app/pull/6) | Ghi sự kiện bằng Analytics | 3 giao diện |
| [#10](https://github.com/vanniee2401/ie104-todo-app/pull/10) | Sửa lỗi trắng trang khi dữ liệu đã lưu bị hỏng, gỡ Crashlytics | 4 unit, 1 E2E |

Cấu hình bảo vệ nhánh:

![Quy tắc Bảo vệ main đang Active](images/p3-ruleset-1.png)

![Bắt buộc pull request, 0 người duyệt](images/p3-ruleset-2.png)

![Bắt buộc unit-and-build và e2e, nhánh phải cập nhật](images/p3-ruleset-3.png)

Thử push thẳng lên `main`, GitHub từ chối:

```text
remote: error: GH013: Repository rule violations found for refs/heads/main.
remote: - Changes must be made through a pull request.
remote: - 2 of 2 required status checks are expected.
 ! [remote rejected] main -> main (push declined due to repository rule violations)
```

![Thông báo GitHub từ chối push thẳng](images/p3-push-bi-chan.png)

Pull request có test đỏ bị khóa nút merge (PR #9):

![Nút Merge pull request bị khóa vì check bắt buộc thất bại](images/p3-merge-khoa.png)

## Phần 4: deploy lên Vercel

- Preview của [PR #4](https://github.com/vanniee2401/ie104-todo-app/pull/4): https://ie104-todo-app-git-feature-doi-tieu-de-vanniee.vercel.app (cần đăng nhập Vercel để mở), tiêu đề "Việc cần làm".
- Production trước khi merge có tiêu đề "Todo App", sau khi merge đổi thành "Việc cần làm".

Thời gian từ lúc merge đến lúc production cập nhật: **khoảng 8 giây**. GitHub ghi nhận merge lúc 08:07:44 UTC ngày 01/01/2027; Vercel bắt đầu tạo bản deploy lúc 08:07:46 và báo sẵn sàng lúc 08:07:52.

## Mở rộng B: Firebase Analytics

| Sự kiện | Tham số |
| --- | --- |
| `add_task` | `title_length` |
| `task_invalid` | `reason`: `empty` hoặc `too_long` |
| `complete_task` | không có |
| `delete_task` | `was_done` |
| `change_filter` | `filter`: `all`, `active` hoặc `done` |

Không sự kiện nào gửi tên công việc.

Kiểm tra trên bản production ngày 01/01/2027, bật chế độ debug bằng Google Tag Assistant vì tiện ích Google Analytics Debugger đã ngừng hỗ trợ. DebugView nhận đủ 5 sự kiện:

![DebugView nhận đủ 5 sự kiện của ứng dụng](images/b-debugview.png)

Ba tham số `filter`, `reason` và `was_done` được khai báo ở Custom definitions:

![Ba custom dimension filter, reason và was_done](images/b-custom-definitions.png)

### Số liệu ngày 01/01/2027

5 người dùng thử, không tính người làm bài.

| Sự kiện | Số lần | Số người dùng (theo Analytics) | Chi tiết |
| --- | --- | --- | --- |
| `add_task` | 52 | 5 | |
| `change_filter` | 52 | 6 | `active` 22, `all` 16, `done` 14 |
| `complete_task` | 28 | 5 | |
| `delete_task` | 25 | 3 | `was_done`: `true` 15, `false` 10 |
| `task_invalid` | 1 | | `empty` 1 |

![Báo cáo Events của Google Analytics ngày 01/01/2027](images/b-su-kien.png)

Số lần và số người dùng lấy từ báo cáo Events, xem ngày 02/01/2027. Chi tiết tham số lấy từ trang Realtime trong ngày 01/01/2027, vì các tham số được khai báo sau khi mọi người dùng thử:

![Số lần chọn từng bộ lọc](images/b-bo-loc.png) ![Số lần xóa việc đã xong và chưa xong](images/b-xoa-viec.png)

Giới hạn của số liệu:

- Số liệu có lẫn thao tác kiểm tra DebugView của người làm bài: 2 `add_task`, 2 `change_filter`, 1 `complete_task`, 1 `delete_task` và 1 `task_invalid`. Lần `task_invalid` duy nhất nhiều khả năng là từ đây.
- Analytics đếm 15 người dùng, nhiều hơn số người được mời, nhưng nhiều nhất chỉ 6 người dùng có thao tác trên danh sách. Phần còn lại chỉ mở trang, có thể là máy chủ tạo ảnh xem trước khi gửi link.
- Mẫu chỉ có 5 người nên các tỉ lệ dưới đây chỉ mang tính gợi ý.

### Nhận xét và đề xuất

1. **Số lần hoàn thành bằng khoảng 54% số lần thêm việc** (28/52). Đề xuất: hiện tiến độ, ví dụ "Đã xong 3/5", bên cạnh số việc còn lại.
2. **Bộ lọc "Chưa xong" được chọn nhiều nhất**, 22/52 lần, khoảng 42%. Đề xuất: nhớ bộ lọc đã chọn, vì hiện nay tải lại trang là quay về "Tất cả".
3. **40% số lần xóa là việc chưa xong** (10/25). Có thể do gõ nhầm hoặc đổi ý, số liệu không cho biết lý do. Đề xuất: cho sửa tên công việc và hoàn tác khi xóa.
