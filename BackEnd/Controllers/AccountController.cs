using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;

namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly string connectionString ="Server=localhost;Database=QuanLyKho;Integrated Security=true;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.taiKhoan) || string.IsNullOrEmpty(request.matKhau))
            {
                return BadRequest(new LoginResponse { success = false, message = "Tài khoản và mật khẩu không được để trống" });
            }

            try
            {
                using (SqlConnection conn = new SqlConnection(connectionString))
                {
                    conn.Open();
                    string sql = "SELECT taiKhoan, role, ghiChu FROM account WHERE taiKhoan = @taiKhoan AND matKhau = @matKhau";

                    using (SqlCommand cmd = new SqlCommand(sql, conn))
                    {
                        cmd.Parameters.AddWithValue("@taiKhoan", request.taiKhoan);
                        cmd.Parameters.AddWithValue("@matKhau", request.matKhau);

                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                return Ok(new LoginResponse
                                {
                                    success = true,
                                    message = "Đăng nhập thành công",
                                    role = reader["role"].ToString(),
                                    ghiChu = reader["ghiChu"]?.ToString() ?? ""
                                });
                            }
                            else
                            {
                                return Unauthorized(new LoginResponse { success = false, message = "Tài khoản hoặc mật khẩu không đúng" });
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new LoginResponse { success = false, message = "Lỗi server: " + ex.Message });
            }
        }
    }
}
