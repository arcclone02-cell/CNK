using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BackEnd.Model
{
    public class ChiTietDangKy
    {
        public long ChiTietDangKyID { get; set; }
        public long DangKyDungCuID { get; set; }
        public long DungCuID { get; set; }
        public int SL_YeuCau { get; set; }
        public int SL_Duyet { get; set; }
        public bool Gui { get; set; }
        public string? Ghi_Chu_Khoa { get; set; }
        public string? Ghi_Chu_Rieng { get; set; }
        public string? Ly_Do_Tu_Choi { get; set; }

        // Navigation properties
        public DangKyDungCu DangKyDungCu { get; set; } = null!;
        public DungCu DungCu { get; set; } = null!;
    }
}
