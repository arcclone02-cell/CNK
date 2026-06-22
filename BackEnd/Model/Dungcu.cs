namespace BackEnd.Model
{
    public class DungCu
    {
        public long DungCuID { get; set; }
        public string Ten_DungCu { get; set; } = string.Empty;
        public string? LoaiDungCu { get; set; }
        public string DVT { get; set; } = string.Empty;
        public bool La_Rieng_Khoa { get; set; }
        public bool Dung_Phau_Thuat { get; set; }
        public int Co_So_Kho { get; set; }
        public int San_Co { get; set; }
        public string? Trang_Thai { get; set; }
        public string? Ghi_Chu { get; set; }

        // Navigation properties
        public ICollection<Khoa_DungCu> Khoa_DungCus { get; set; } = [];
        public ICollection<ChiTietDangKy> ChiTietDangKys { get; set; } = [];
    }

    // DTO for API responses - maintains backward compatibility with existing database schema
    public class DungCuDto
    {
        public string? MaDungCu { get; set; }
        public string? TenDungCu { get; set; }
        public string? DVT { get; set; }
        public int? CoSoKho { get; set; }
        public int? SoLuongMuon { get; set; }
        public string? KhoaMuon { get; set; }
        public int? LoaiDung { get; set; }
        public string? GhiChu { get; set; }
    }
}