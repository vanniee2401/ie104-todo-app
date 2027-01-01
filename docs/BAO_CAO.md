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
| E2E | `e2e/todo.spec.js` | 6 |

Unit test có đủ giá trị biên của tên công việc: 0, 1, 100 và 101 ký tự. Logic danh sách nằm trong các hàm thuần ở `src/lib/todo.js`, tách khỏi giao diện ở `src/App.jsx`.

> **Cần bổ sung:** ảnh chạy `npm test` (`images/p1-npm-test.png`) và `npm run test:e2e` (`images/p1-e2e.png`).

## Phần 2: GitHub Actions

- Workflow xanh trên `main`: [lần chạy đầu tiên](https://github.com/vanniee2401/ie104-todo-app/actions/runs/53110191322), cả `unit-and-build` và `e2e` đều qua.
- Pull request bị CI báo đỏ: [#1](https://github.com/vanniee2401/ie104-todo-app/pull/1), [log của job `unit-and-build`](https://github.com/vanniee2401/ie104-todo-app/actions/runs/53110235226/job/164462305362). PR này được mở lại thành [#9](https://github.com/vanniee2401/ie104-todo-app/pull/9).

Trên nhánh `thu-loi`, test "thêm việc mới và cập nhật bộ đếm" bị cố ý đổi từ "Còn 1 việc" thành "Còn 2 việc". Log chỉ đúng dòng sai:

```text
FAIL src/App.test.jsx > thêm việc mới và cập nhật bộ đếm
TestingLibraryElementError: Unable to find an element with the text: Còn 2 việc.
 ❯ src/App.test.jsx:19:17
Tests  1 failed | 15 passed (16)
```

Job `e2e` bị bỏ qua vì có `needs: unit-and-build`.

> **Cần bổ sung:** ảnh workflow xanh (`images/p2-ci-xanh.png`) và ảnh pull request đỏ kèm log (`images/p2-ci-do.png`).

## Phần 3: pull request và bảo vệ nhánh main

Quy tắc cho `main`: bắt buộc qua pull request (0 người duyệt), bắt buộc `unit-and-build` và `e2e` phải qua, nhánh phải cập nhật với `main` trước khi merge.

Pull request đã merge:

| PR | Nội dung | Test kèm theo |
| --- | --- | --- |
| [#2](https://github.com/vanniee2401/ie104-todo-app/pull/2) | F3: xóa công việc | 2 unit, 1 giao diện |
| [#3](https://github.com/vanniee2401/ie104-todo-app/pull/3) | F4: lọc công việc | 3 unit, 1 giao diện, 1 E2E |
| [#4](https://github.com/vanniee2401/ie104-todo-app/pull/4) | Đổi tiêu đề trang | 1 E2E |
| [#5](https://github.com/vanniee2401/ie104-todo-app/pull/5) | Theo dõi lỗi bằng Crashlytics | 1 E2E |
| [#6](https://github.com/vanniee2401/ie104-todo-app/pull/6) | Ghi sự kiện bằng Analytics | 3 giao diện |

> **Cần bổ sung:** ảnh cấu hình bảo vệ nhánh (`images/p3-ruleset.png`), ảnh nút merge bị khóa ở PR #9 (`images/p3-merge-khoa.png`), và thông báo GitHub trả về khi thử push thẳng lên `main`.

## Phần 4: deploy lên Vercel

- Preview của [PR #4](https://github.com/vanniee2401/ie104-todo-app/pull/4): https://ie104-todo-app-git-feature-doi-tieu-de-vanniee.vercel.app (cần đăng nhập Vercel để mở), tiêu đề "Việc cần làm".
- Production trước khi merge có tiêu đề "Todo App", sau khi merge đổi thành "Việc cần làm".

Thời gian từ lúc merge đến lúc production cập nhật: **khoảng 8 giây**. GitHub ghi nhận merge lúc 08:07:44 UTC ngày 01/01/2027; Vercel bắt đầu tạo bản deploy lúc 08:07:46 và báo sẵn sàng lúc 08:07:52.

## Mở rộng A: Firebase Crashlytics

Crashlytics được bật trong `src/lib/firebase.js`, ngay khi nạp module, thay vì bằng component `<FirebaseCrashlytics>` trong `App`. Component đó khởi động trong `useEffect`, nên khi `App` sập ngay ở lần render đầu thì nó chưa kịp chạy và lỗi không được gửi.

> **Cần bổ sung sau khi cấu hình Firebase:** ảnh lỗi thử và thời gian chờ thật (`images/a-loi-thu.png`); ảnh issue crash do dữ liệu hỏng, có mã phiên bản (`images/a-crash.png`); ảnh lỗi đã bắt sau khi sửa (`images/a-da-bat.png`); link pull request sửa lỗi.

**Vì sao test ở Phần 1 không phát hiện lỗi này?** Các test đều bắt đầu với localStorage trống hoặc với dữ liệu do chính ứng dụng ghi ra, nên `JSON.parse` luôn nhận được JSON hợp lệ. Không test nào đặt dữ liệu hỏng vào khóa `todos`. Test chỉ kiểm tra những tình huống người viết đã nghĩ tới.

**Biết bản sửa đã có hiệu lực nhờ thông tin nào trên Crashlytics?** Nhờ mã phiên bản gắn với mỗi lỗi, chính là 7 ký tự đầu của mã commit đã deploy. Khi lặp lại thao tác làm hỏng dữ liệu trên bản mới, lỗi mang mã commit của bản sửa và được ghi là lỗi đã bắt, không còn là crash.

> **Cần bổ sung:** mã commit của bản bị lỗi và của bản đã sửa, đọc từ Crashlytics.

## Mở rộng B: Firebase Analytics

| Sự kiện | Tham số |
| --- | --- |
| `add_task` | `title_length` |
| `task_invalid` | `reason`: `empty` hoặc `too_long` |
| `complete_task` | không có |
| `delete_task` | `was_done` |
| `change_filter` | `filter`: `all`, `active` hoặc `done` |

Không sự kiện nào gửi tên công việc.

> **Cần bổ sung sau khi có người dùng thật:** ảnh DebugView (`images/b-debugview.png`), số người đã dùng, bảng số liệu, 3 nhận xét và 3 đề xuất.
