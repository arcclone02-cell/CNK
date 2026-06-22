using Microsoft.AspNetCore.Mvc;
using BackEnd.Data;
using BackEnd.Model;
using Microsoft.EntityFrameworkCore;

namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AccountController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.TaiKhoan) || string.IsNullOrEmpty(request.MatKhau))
            {
                return BadRequest(new LoginResponse 
                { 
                    success = false, 
                    message = "Tài khoản và mật khẩu không được để trống" 
                });
            }

            try
            {
                var khoa = await _context.Khoas
                    .FirstOrDefaultAsync(k => k.Tai_Khoan == request.TaiKhoan && k.Mat_Khau == request.MatKhau);

                if (khoa != null)
                {
                    return Ok(new LoginResponse
                    {
                        success = true,
                        message = "Đăng nhập thành công",
                        role = khoa.Tai_Khoan == "cnk" ? "Admin" : "User",
                        ghiChu = khoa.KhoaID.ToString()
                    });
                }
                else
                {
                    return Unauthorized(new LoginResponse 
                    { 
                        success = false, 
                        message = "Tài khoản hoặc mật khẩu không đúng" 
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new LoginResponse 
                { 
                    success = false, 
                    message = "Lỗi server: " + ex.Message 
                });
            }
        }
    }
}
