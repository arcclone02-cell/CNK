import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DSDC.css';


export default function AdminDashboard() {
  const navigate = useNavigate();
  
  // Khởi tạo state là mảng rỗng ban đầu
  const [equipments, setEquipments] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showMenu, setShowMenu] = useState(false);

  // Gọi dữ liệu từ C# Backend khi component được load
  useEffect(() => {
     
    fetch('https://localhost:44312/api/dungcu')
      .then(response => {
        if (!response.ok) {
          throw new Error('Lỗi mạng hoặc API chưa chạy');
        }
        return response.json(); 
      })
      .then(data => {
        setEquipments(data); 
      })
      .catch(error => {
        console.error("Có lỗi xảy ra khi gọi dữ liệu: ", error);
      });
  }, []);

  // Hàm xử lý đăng xuất
  const handleLogout = () => {
    navigate('/');
  };

  // Hàm xử lý khi click vào hàng dữ liệu
  const handleRowClick = (item) => {
    setSelectedItem(item);
  };
  return (
    <div className="admin-layout">
      {/* THANH MENU TOP */}
      <div className="top-menu">
        <button onClick={handleLogout} className="menu-btn">Đăng nhập (Thoát)</button>
        
        <div className="dropdown" onMouseEnter={() => setShowMenu(true)} onMouseLeave={() => setShowMenu(false)}>
          <button className="menu-btn">Chức năng ▾</button>
          {showMenu && (
            <div className="dropdown-content">
              <a href="#">Danh mục dụng cụ CNK</a>
              <a href="#">Duyệt đăng ký dụng cụ</a>
            </div>
          )}
        </div>
      </div>

      <div className="main-content">
        {/* GROUP BOX 2: BẢNG DỮ LIỆU */}
        <div className="group-box table-section">
          <h3>Danh sách Dụng cụ (SQL)</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên Dụng Cụ</th>
                <th>ĐVT</th>
                <th>Cơ số kho</th>
                <th>Hiện có</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {equipments.map((item) => (
                <tr 
                  key={item.stt} 
                  onClick={() => handleRowClick(item)}
                  className={selectedItem?.stt === item.stt ? 'selected-row' : ''}
                >
                  <td>{item.stt}</td>
                  <td>{item.tenDungCu}</td>
                  <td>{item.dvt}</td>
                  <td>{item.coSoKho}</td>
                  <td>{item.hienCo}</td>
                  <td>{item.ghiChu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* GROUP BOX 1: FORM CHI TIẾT */}
        <div className="group-box form-section">
          <h3>Chi tiết Dụng cụ</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Tên danh mục:</label>
              <input type="text" value={selectedItem ? selectedItem.tenDungCu : ''} readOnly className="large-input" />
            </div>
            <div className="form-group">
              <label>Đơn vị tính:</label>
              <input type="text" value={selectedItem ? selectedItem.dvt : ''} readOnly />
            </div>
            <div className="form-group">
              <label>Cơ số kho:</label>
              <input type="text" value={selectedItem ? selectedItem.coSoKho : ''} readOnly />
            </div>
            <div className="form-group">
              <label>Hiện có:</label>
              <input type="text" value={selectedItem ? selectedItem.hienCo : ''} readOnly />
            </div>
          </div>

          <div className="action-buttons">
            <button className="btn">Xóa text</button>
            <button className="btn">Thêm mới</button>
            <button className="btn">Cập nhật</button>
            <button className="btn">Thoát</button>
          </div>
        </div>
      </div>
    </div>
  );
}