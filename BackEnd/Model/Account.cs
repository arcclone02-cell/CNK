namespace BackEnd
{
    public class Account
    {
        public string TaiKhoan { get; set; }
        public string MatKhau { get; set; }
        public string role { get; set; }
        public string ghiChu { get; set; }
    }

    public class LoginRequest
    {
        public string TaiKhoan { get; set; }
        public string MatKhau { get; set; }
    }

    public class LoginResponse
    {
        public bool success { get; set; }
        public string message { get; set; }
        public string role { get; set; }
        public string ghiChu { get; set; }
    }
}
