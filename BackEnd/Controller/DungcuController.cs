using Microsoft.AspNetCore.Mvc;
using BackEnd.Data;
using BackEnd.Model;
using Microsoft.EntityFrameworkCore;

namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DungcuController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DungcuController(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lấy danh sách tất cả dụng cụ
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<List<object>>> GetDanhSachDungCu()
        {
            try
            {
                var listDungCu = await _context.DungCus
                    .Select(dc => new
                    {
                        id = dc.DungCuID,
                        tenDungCu = dc.Ten_DungCu,
                        loaiDungCu = dc.LoaiDungCu,
                        dvt = dc.DVT,
                        laRiengKhoa = dc.La_Rieng_Khoa,
                        dungPhauThuat = dc.Dung_Phau_Thuat,
                        coSoKho = dc.Co_So_Kho,
                        sanCo = dc.San_Co,
                        trangThai = dc.Trang_Thai,
                        ghiChu = dc.Ghi_Chu
                    })
                    .ToListAsync();

                return Ok(listDungCu);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Lỗi lấy dữ liệu: {ex.Message}" });
            }
        }

        /// <summary>
        /// Lấy chi tiết một dụng cụ
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetDungCuById(long id)
        {
            try
            {
                var dungCu = await _context.DungCus
                    .Where(dc => dc.DungCuID == id)
                    .Select(dc => new
                    {
                        id = dc.DungCuID,
                        tenDungCu = dc.Ten_DungCu,
                        loaiDungCu = dc.LoaiDungCu,
                        dvt = dc.DVT,
                        laRiengKhoa = dc.La_Rieng_Khoa,
                        dungPhauThuat = dc.Dung_Phau_Thuat,
                        coSoKho = dc.Co_So_Kho,
                        sanCo = dc.San_Co,
                        trangThai = dc.Trang_Thai,
                        ghiChu = dc.Ghi_Chu
                    })
                    .FirstOrDefaultAsync();

                if (dungCu == null)
                    return NotFound(new { message = "Không tìm thấy dụng cụ với ID: " + id });

                return Ok(dungCu);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Lỗi lấy dữ liệu: {ex.Message}" });
            }
        }

        /// <summary>
        /// Thêm mới dụng cụ
        /// </summary>
        [HttpPost]
        public async Task<ActionResult> AddDungCu([FromBody] DungCu dungCu)
        {
            if (dungCu == null || string.IsNullOrEmpty(dungCu.Ten_DungCu))
            {
                return BadRequest(new { message = "Tên dụng cụ không được để trống" });
            }

            try
            {
                _context.DungCus.Add(dungCu);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Thêm mới dụng cụ thành công!", id = dungCu.DungCuID });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Lỗi thêm mới: " + ex.Message });
            }
        }

        /// <summary>
        /// Cập nhật dụng cụ
        /// </summary>
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateDungCu(long id, [FromBody] DungCu dungCuUpdate)
        {
            if (dungCuUpdate == null || string.IsNullOrEmpty(dungCuUpdate.Ten_DungCu))
            {
                return BadRequest(new { message = "Dữ liệu không hợp lệ" });
            }

            try
            {
                var dungCu = await _context.DungCus.FindAsync(id);
                if (dungCu == null)
                {
                    return NotFound(new { message = "Không tìm thấy dụng cụ với ID: " + id });
                }

                dungCu.Ten_DungCu = dungCuUpdate.Ten_DungCu;
                dungCu.LoaiDungCu = dungCuUpdate.LoaiDungCu;
                dungCu.DVT = dungCuUpdate.DVT;
                dungCu.La_Rieng_Khoa = dungCuUpdate.La_Rieng_Khoa;
                dungCu.Dung_Phau_Thuat = dungCuUpdate.Dung_Phau_Thuat;
                dungCu.Co_So_Kho = dungCuUpdate.Co_So_Kho;
                dungCu.San_Co = dungCuUpdate.San_Co;
                dungCu.Trang_Thai = dungCuUpdate.Trang_Thai;
                dungCu.Ghi_Chu = dungCuUpdate.Ghi_Chu;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật dụng cụ thành công!" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Lỗi cập nhật: " + ex.Message });
            }
        }

        /// <summary>
        /// Xóa dụng cụ
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteDungCu(long id)
        {
            try
            {
                var dungCu = await _context.DungCus.FindAsync(id);
                if (dungCu == null)
                {
                    return NotFound(new { message = "Không tìm thấy dụng cụ với ID: " + id });
                }

                _context.DungCus.Remove(dungCu);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Xóa dụng cụ thành công!" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Lỗi xóa: " + ex.Message });
            }
        }
    }
}