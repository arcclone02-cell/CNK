using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient; 
namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly string connectionString ="Server=localhost;Database=SinhTo;Integrated Security=true;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.TaiKhoan) || string.IsNullOrEmpty(request.MatKhau))
            {
                return BadRequest(new LoginResponse { success = false, message = "Tài khoản và mật khẩu không được để trống" });
            }

            try
            {
                using (SqlConnection conn = new SqlConnection(connectionString))
                {
                    conn.Open();
                    string sql = "SELECT TaiKhoan, MatKhau, role, ghiChu FROM Account WHERE TaiKhoan = @TaiKhoan AND MatKhau = @MatKhau";

                    using (SqlCommand cmd = new SqlCommand(sql, conn))
                    {
                        cmd.Parameters.AddWithValue("@TaiKhoan", request.TaiKhoan);
                        cmd.Parameters.AddWithValue("@MatKhau", request.MatKhau);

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
