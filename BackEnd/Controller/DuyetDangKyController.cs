using Microsoft.AspNetCore.Mvc;
using BackEnd.Data;
using BackEnd.Model;
using Microsoft.EntityFrameworkCore;

namespace BackEnd.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DuyetDangKyController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DuyetDangKyController(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lấy danh sách khoa chưa duyệt (TrangThaiDK = "Đang chờ duyệt")
        /// </summary>
        [HttpGet("khoaChuaDuyet")]
        public async Task<ActionResult<List<object>>> GetKhoaChuaDuyet()
        {
            try
            {
                var khoaChuaDuyet = await _context.DangKyDungCus
                    .Where(x => x.TrangThaiDK == "Đang chờ duyệt")
                    .Include(x => x.Khoa)
                    .GroupBy(x => x.KhoaID)
                    .Select(g => new
                    {
                        id = g.Key,
                        tenKhoa = g.First().Khoa.Ten_Khoa,
                        soLuongDon = g.Count()
                    })
                    .ToListAsync();

                return Ok(khoaChuaDuyet);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Lấy danh sách khoa đã duyệt (TrangThaiDK = "Đã duyệt")
        /// </summary>
        [HttpGet("khoaDaDuyet")]
        public async Task<ActionResult<List<object>>> GetKhoaDaDuyet()
        {
            try
            {
                var khoaDaDuyet = await _context.DangKyDungCus
                    .Where(x => x.TrangThaiDK == "Đã duyệt")
                    .Include(x => x.Khoa)
                    .GroupBy(x => x.KhoaID)
                    .Select(g => new
                    {
                        id = g.Key,
                        tenKhoa = g.First().Khoa.Ten_Khoa,
                        soLuongDon = g.Count()
                    })
                    .ToListAsync();

                return Ok(khoaDaDuyet);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Lấy danh sách đơn đăng ký của một khoa
        /// </summary>
        [HttpGet("donDangKy/{khoaId}")]
        public async Task<ActionResult<List<object>>> GetDonDangKyByKhoa(int khoaId)
        {
            try
            {
                var donDangKy = await _context.DangKyDungCus
                    .Where(x => x.KhoaID == khoaId)
                    .Select(x => new
                    {
                        id = x.DangKyDungCuID,
                        khoaId = x.KhoaID,
                        soXe = x.So_Xe,
                        nguoiGui = x.Nguoi_Gui,
                        ngayDangKy = x.Ngay_DangKy,
                        trangThai = x.TrangThaiDK,
                        ngayDuyet = x.Ngay_Duyet
                    })
                    .ToListAsync();

                return Ok(donDangKy);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Lấy chi tiết dụng cụ của một đơn đăng ký
        /// </summary>
        [HttpGet("chiTiet/{dangKyId}")]
        public async Task<ActionResult<List<object>>> GetChiTietDungCu(long dangKyId)
        {
            try
            {
                var chiTiet = await _context.ChiTietDangKys
                    .Where(x => x.DangKyDungCuID == dangKyId)
                    .Include(x => x.DungCu)
                    .Include(x => x.DangKyDungCu)
                    .Select(x => new
                    {
                        id = x.ChiTietDangKyID,
                        dungCuId = x.DungCuID,
                        tenDungCu = x.DungCu.Ten_DungCu,
                        dvt = x.DungCu.DVT,
                        slYeuCau = x.SL_YeuCau,
                        slDuyet = x.SL_Duyet,
                        gui = x.Gui,
                        ghiChuKhoa = x.Ghi_Chu_Khoa,
                        ghiChuRieng = x.Ghi_Chu_Rieng,
                        lyDoTuChoi = x.Ly_Do_Tu_Choi
                    })
                    .ToListAsync();

                return Ok(chiTiet);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Cập nhật chi tiết duyệt dụng cụ
        /// </summary>
        [HttpPut("capNhatChiTiet/{chiTietDangKyID}")]
        public async Task<ActionResult> UpdateChiTiet(long chiTietDangKyID, [FromBody] ChiTietDangKyUpdateDto dto)
        {
            try
            {
                var chiTiet = await _context.ChiTietDangKys.FindAsync(chiTietDangKyID);
                if (chiTiet == null)
                    return NotFound(new { message = "Không tìm thấy chi tiết đăng ký" });

                chiTiet.SL_Duyet = dto.SL_Duyet;
                chiTiet.Gui = dto.Gui;
                chiTiet.Ghi_Chu_Khoa = dto.Ghi_Chu_Khoa;
                chiTiet.Ly_Do_Tu_Choi = dto.Ly_Do_Tu_Choi;

                _context.ChiTietDangKys.Update(chiTiet);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật thành công" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Duyệt toàn bộ chi tiết cho một đơn đăng ký
        /// </summary>
        [HttpPost("duyet/{dangKyId}")]
        public async Task<ActionResult> DuyetDonDangKy(long dangKyId)
        {
            try
            {
                var dangKy = await _context.DangKyDungCus.FindAsync(dangKyId);
                if (dangKy == null)
                    return NotFound(new { message = "Không tìm thấy đơn đăng ký" });

                dangKy.TrangThaiDK = "Đã duyệt";
                dangKy.Ngay_Duyet = DateTime.Now;

                _context.DangKyDungCus.Update(dangKy);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Duyệt đơn thành công" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Từ chối dơn đăng ký
        /// </summary>
        [HttpPost("tuChoi/{dangKyId}")]
        public async Task<ActionResult> TuChoiDonDangKy(long dangKyId, [FromBody] TuChoiDto dto)
        {
            try
            {
                var dangKy = await _context.DangKyDungCus.FindAsync(dangKyId);
                if (dangKy == null)
                    return NotFound(new { message = "Không tìm thấy đơn đăng ký" });

                dangKy.TrangThaiDK = "Từ chối";
                dangKy.Ngay_Duyet = DateTime.Now;

                // Cập nhật lý do từ chối cho chi tiết
                var chiTiets = await _context.ChiTietDangKys
                    .Where(x => x.DangKyDungCuID == dangKyId)
                    .ToListAsync();

                foreach (var ct in chiTiets)
                {
                    ct.Ly_Do_Tu_Choi = dto.LyDo;
                    _context.ChiTietDangKys.Update(ct);
                }

                _context.DangKyDungCus.Update(dangKy);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Từ chối đơn thành công" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Lưu toàn bộ chi tiết duyệt cho một đơn
        /// </summary>
        [HttpPost("luu/{dangKyId}")]
        public async Task<ActionResult> SaveChiTiet(long dangKyId, [FromBody] List<ChiTietDangKyUpdateDto> dtos)
        {
            try
            {
                foreach (var dto in dtos)
                {
                    var chiTiet = await _context.ChiTietDangKys.FindAsync(dto.ChiTietDangKyID);
                    if (chiTiet != null)
                    {
                        chiTiet.SL_Duyet = dto.SL_Duyet;
                        chiTiet.Gui = dto.Gui;
                        chiTiet.Ghi_Chu_Khoa = dto.Ghi_Chu_Khoa;
                        chiTiet.Ly_Do_Tu_Choi = dto.Ly_Do_Tu_Choi;
                        _context.ChiTietDangKys.Update(chiTiet);
                    }
                }

                await _context.SaveChangesAsync();
                return Ok(new { message = "Lưu thành công" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
        /// <summary>
    /// Khoa tạo đơn đăng ký dụng cụ mới
    /// </summary>
    [HttpPost("taoDon")]
    public async Task<ActionResult> TaoDonDangKy([FromBody] TaoDonDto dto)
    {
        try
        {
            var dangKy = new DangKyDungCu
            {
                KhoaID = dto.KhoaId,
                Nguoi_Gui = dto.NguoiGui ?? string.Empty,
                So_Xe = dto.SoXe,
                Ngay_DangKy = DateTime.Now,
                TrangThaiDK = "Đang chờ duyệt"
            };

            _context.DangKyDungCus.Add(dangKy);
            await _context.SaveChangesAsync();

            foreach (var item in dto.Items)
            {
                _context.ChiTietDangKys.Add(new ChiTietDangKy
                {
                    DangKyDungCuID = dangKy.DangKyDungCuID,
                    DungCuID = item.DungCuId,
                    SL_YeuCau = item.SoLuong,
                    SL_Duyet = 0,
                    Gui = false,
                    Ghi_Chu_Khoa = item.GhiChu
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Gửi đơn thành công!", id = dangKy.DangKyDungCuID });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}

    /// <summary>
    /// DTO cho việc cập nhật chi tiết đăng ký
    /// </summary>
    public class ChiTietDangKyUpdateDto
    {
        public long ChiTietDangKyID { get; set; }
        public int SL_Duyet { get; set; }
        public bool Gui { get; set; }
        public string? Ghi_Chu_Khoa { get; set; }
        public string? Ly_Do_Tu_Choi { get; set; }
    }

    /// <summary>
    /// DTO cho việc từ chối đơn
    /// </summary>
    public class TuChoiDto
    {
        public string? LyDo { get; set; }
    }

    /// <summary>
    /// DTO cho việc tạo đơn đăng ký mới
    /// </summary>
    public class TaoDonDto
    {
        public int KhoaId { get; set; }
        public string? NguoiGui { get; set; }
        public string? SoXe { get; set; }
        public List<TaoDonItemDto> Items { get; set; } = [];
    }

    public class TaoDonItemDto
    {
        public long DungCuId { get; set; }
        public int SoLuong { get; set; }
        public string? GhiChu { get; set; }
    }
}
