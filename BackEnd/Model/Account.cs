namespace BackEnd.Model
{
    public class Khoa
    {
        public int KhoaID { get; set; }
        public string Ten_Khoa { get; set; } = string.Empty;
        public string Tai_Khoan { get; set; } = string.Empty;
        public string Mat_Khau { get; set; } = string.Empty;

        // Navigation properties
        public ICollection<Khoa_DungCu> Khoa_DungCus { get; set; } = [];
        public ICollection<DangKyDungCu> DangKyDungCus { get; set; } = [];
    }

    public class LoginRequest
    {
        public string TaiKhoan { get; set; } = string.Empty;
        public string MatKhau { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public bool success { get; set; }
        public string? message { get; set; }
        public string? role { get; set; }
        public string? ghiChu { get; set; }
    }
}
