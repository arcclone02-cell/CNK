namespace BackEnd.Model
{
    public class Khoa_DungCu
    {
        public long Khoa_DungCuID { get; set; }
        public int KhoaID { get; set; }
        public long DungCuID { get; set; }

        // Navigation properties
        public Khoa Khoa { get; set; } = null!;
        public DungCu DungCu { get; set; } = null!;
    }
}
