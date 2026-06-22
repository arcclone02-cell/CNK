namespace BackEnd.Model
{
    public class DangKyDungCu
    {
        public long DangKyDungCuID { get; set; }
        public int KhoaID { get; set; }
        public string? So_Xe { get; set; }
        public string Nguoi_Gui { get; set; } = string.Empty;
        public DateTime Ngay_DangKy { get; set; }
        public string TrangThaiDK { get; set; } = string.Empty;
        public DateTime? Ngay_Duyet { get; set; }

        // Navigation properties
        public Khoa Khoa { get; set; } = null!;
        public ICollection<ChiTietDangKy> ChiTietDangKys { get; set; } = [];
    }
}
