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
    public class DungcuController : ControllerBase
    {
        private readonly string connectionString = "Server=localhost;Database=QuanLyKho;Integrated Security=true;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpGet]
        public ActionResult<List<Dungcu>> GetDanhSachDungCu()
        {
            List<Dungcu> listDungCu = new List<Dungcu>();

            try
            {
                using (SqlConnection conn = new SqlConnection(connectionString))
                {
                    conn.Open();
                    string sql = "SELECT stt, tenDungCu, dvt, coSoKho, hienCo, ghiChu FROM DungCuKhoVoTrung";


                    using (SqlCommand cmd = new SqlCommand(sql, conn))
                    {
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                listDungCu.Add(new Dungcu
                                {
                                    stt = Convert.ToInt32(reader["stt"]),
                                    tenDungCu = reader["tenDungCu"].ToString(),
                                    dvt = reader["dvt"].ToString(),
                                    coSoKho = reader["coSoKho"] != DBNull.Value ? Convert.ToInt32(reader["coSoKho"]) : 0,
                                    hienCo = reader["hienCo"] != DBNull.Value ? Convert.ToInt32(reader["hienCo"]) : 0,
                                    ghiChu = reader["ghiChu"]?.ToString() ?? ""
                                });
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Lỗi lấy dữ liệu: " + ex.Message });
            }

            return Ok(listDungCu);
        }
    }
}