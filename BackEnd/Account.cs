using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace BackEnd
{
    public class Account
    {
        public string taiKhoan { get; set; }
        public string matKhau { get; set; }
        public string role { get; set; }
        public string ghiChu { get; set; }
    }

    public class LoginRequest
    {
        public string taiKhoan { get; set; }
        public string matKhau { get; set; }
    }

    public class LoginResponse
    {
        public bool success { get; set; }
        public string message { get; set; }
        public string role { get; set; }
        public string ghiChu { get; set; }
    }
}
