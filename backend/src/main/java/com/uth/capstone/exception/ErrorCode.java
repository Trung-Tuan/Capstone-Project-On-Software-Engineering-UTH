package com.uth.capstone.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Lỗi không xác định từ hệ thống", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Mã lỗi không hợp lệ", HttpStatus.BAD_REQUEST),
    USER_EXISTED(1002, "Người dùng đã tồn tại", HttpStatus.BAD_REQUEST),
    USER_NOT_EXISTED(1003, "Không tìm thấy người dùng", HttpStatus.NOT_FOUND),
    UNAUTHENTICATED(1004, "Chưa xác thực đăng nhập", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1005, "Bạn không có quyền thực hiện hành động này", HttpStatus.FORBIDDEN),
    RESOURCE_NOT_FOUND(1006, "Không tìm thấy tài nguyên yêu cầu", HttpStatus.NOT_FOUND),
    INVALID_REQUEST(1007, "Dữ liệu yêu cầu không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_GOOGLE_TOKEN(1008, "Google ID Token không hợp lệ hoặc đã hết hạn", HttpStatus.UNAUTHORIZED),
    INVALID_SCHOOL_EMAIL(1009, "Chỉ chấp nhận tài khoản email trường học (@ut.edu.vn)", HttpStatus.FORBIDDEN),
    USER_LOCKED(1010, "Tài khoản của bạn đã bị khóa do vi phạm quy định sử dụng", HttpStatus.FORBIDDEN),
    INVALID_TOKEN(1011, "Token xác thực không hợp lệ hoặc đã hết hạn", HttpStatus.UNAUTHORIZED),
    TOO_MANY_IMAGES(1012, "Mỗi bài đăng chỉ được phép đính kèm tối đa 3 ảnh", HttpStatus.BAD_REQUEST),
    FILE_TOO_LARGE(1013, "Dung lượng mỗi ảnh không được vượt quá 5MB", HttpStatus.PAYLOAD_TOO_LARGE),
    INVALID_IMAGE_FORMAT(1014, "Định dạng file không hợp lệ (chỉ chấp nhận ảnh JPG, JPEG, PNG, WEBP)", HttpStatus.BAD_REQUEST),
    IMAGE_UPLOAD_FAILED(1015, "Lỗi trong quá trình nén hoặc tải ảnh lên hệ thống lưu trữ", HttpStatus.INTERNAL_SERVER_ERROR),
    POST_NOT_FOUND(1016, "Không tìm thấy bài đăng yêu cầu", HttpStatus.NOT_FOUND),
    CATEGORY_NOT_FOUND(1017, "Không tìm thấy danh mục đồ vật", HttpStatus.NOT_FOUND),
    LOCATION_NOT_FOUND(1018, "Không tìm thấy địa điểm trong trường", HttpStatus.NOT_FOUND),
    NOT_POST_AUTHOR(1019, "Bạn chỉ có quyền thao tác trên bài đăng của chính mình", HttpStatus.FORBIDDEN),
    POST_ALREADY_CLOSED(1020, "Không thể chỉnh sửa bài đăng đã đóng hoặc đã hoàn tất trao trả", HttpStatus.BAD_REQUEST),
    INVALID_POST_STATUS_TRANSITION(1021, "Tác giả chỉ được phép đổi trạng thái bài đăng thành Đã nhận lại (RESOLVED hoặc CLAIMED)", HttpStatus.BAD_REQUEST),
    INVALID_DATE_RANGE(1022, "Khoảng thời gian lọc không hợp lệ (Từ ngày phải nhỏ hơn hoặc bằng Đến ngày)", HttpStatus.BAD_REQUEST),
    INVALID_FILTER_PARAMETER(1023, "Tham số lọc hoặc sắp xếp không hợp lệ", HttpStatus.BAD_REQUEST),
    CATEGORY_ALREADY_EXISTS(1024, "Tên danh mục đồ vật đã tồn tại trong hệ thống", HttpStatus.BAD_REQUEST),
    LOCATION_ALREADY_EXISTS(1025, "Tổ hợp Tòa nhà + Tầng + Phòng/Khu vực đã tồn tại", HttpStatus.BAD_REQUEST),
    CLAIM_NOT_FOUND(1026, "Không tìm thấy yêu cầu xác minh nhận đồ", HttpStatus.NOT_FOUND),
    CLAIM_NOT_ALLOWED(1027, "Không thể gửi yêu cầu nhận đồ cho bài đăng này", HttpStatus.BAD_REQUEST),
    DUPLICATE_CLAIM(1028, "Bạn đã gửi yêu cầu nhận đồ cho bài đăng này và đang chờ xét duyệt", HttpStatus.BAD_REQUEST),
    CLAIM_ALREADY_PROCESSED(1029, "Yêu cầu nhận đồ này đã được xử lý trước đó", HttpStatus.BAD_REQUEST),
    REJECT_REASON_REQUIRED(1030, "Vui lòng nhập lý do từ chối duyệt bài để thông báo cho sinh viên", HttpStatus.BAD_REQUEST),
    POST_NOT_PENDING(1031, "Bài đăng này không ở trạng thái chờ duyệt (PENDING)", HttpStatus.BAD_REQUEST),
    CANNOT_LOCK_SELF(1032, "Bạn không thể tự khóa hoặc hạ quyền tài khoản đang đăng nhập", HttpStatus.BAD_REQUEST);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
