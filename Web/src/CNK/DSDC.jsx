import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DSDC.css';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [equipments, setEquipments] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    tenDungCu: '',
    dvt: '',
    coSoKho: '',
    ghiChu: ''
  });
  const [isAdding, setIsAdding] = useState(false);

  const loadData = () => {
    fetch('http://localhost:5198/api/dungcu')
      .then(response => {
        if (!response.ok) {
          return response.text().then(text => {
            throw new Error(`HTTP ${response.status}: ${text}`);
          });
        }
        return response.json();
      })
      .then(data => {
        setEquipments(data);
      })
      .catch(error => {
        console.error('Lỗi tải dữ liệu:', error.message);
        alert(`Lỗi tải dữ liệu: ${error.message}`);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    navigate('/');
  };

  const handleRowClick = (item) => {
    setSelectedItem(item);
    setFormData({
      id: item.id,
      tenDungCu: item.tenDungCu || '',
      dvt: item.dvt || '',
      coSoKho: item.coSoKho || '',
      ghiChu: item.ghiChu || ''
    });
    setIsAdding(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDelete = () => {
    if (!selectedItem) {
      alert('Vui lòng chọn một dụng cụ để xóa!');
      return;
    }
    if (window.confirm('Bạn có chắc chắn muốn xóa không?')) {
      fetch(`http://localhost:5198/api/dungcu/${selectedItem.id}`, { method: 'DELETE' })
        .then(response => {
          if (response.ok) {
            alert('Xóa thành công!');
            setSelectedItem(null);
            setFormData({ id: null, tenDungCu: '', dvt: '', coSoKho: '', ghiChu: '' });
            loadData();
          } else {
            return response.text().then(text => {
              alert(`Lỗi xóa: HTTP ${response.status} - ${text}`);
            });
          }
        })
        .catch(error => {
          alert(`Lỗi khi xóa: ${error.message}`);
        });
    }
  };

  const handleAdd = () => {
    if (!isAdding) {
      setIsAdding(true);
      setSelectedItem(null);
      setFormData({ id: null, tenDungCu: '', dvt: '', coSoKho: '', ghiChu: '' });
    } else {
      fetch('http://localhost:5198/api/dungcu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Ten_DungCu: formData.tenDungCu,
          DVT: formData.dvt,
          Co_So_Kho: parseInt(formData.coSoKho) || 0,
          Ghi_Chu: formData.ghiChu,
          Trang_Thai: 'Hoạt động'
        })
      })
        .then(response => {
          if (response.ok) {
            alert('Thêm mới thành công!');
            setIsAdding(false);
            loadData();
          } else {
            return response.text().then(text => {
              alert(`Lỗi thêm mới: HTTP ${response.status} - ${text}`);
            });
          }
        })
        .catch(error => {
          alert(`Lỗi khi thêm mới: ${error.message}`);
        });
    }
  };

  const handleUpdate = () => {
    if (isAdding) {
      alert('Đang ở chế độ thêm mới, vui lòng chọn 1 mục trong bảng để cập nhật!');
      return;
    }
    if (!selectedItem) {
      alert('Vui lòng chọn một dụng cụ để cập nhật!');
      return;
    }
    fetch(`http://localhost:5198/api/dungcu/${selectedItem.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Ten_DungCu: formData.tenDungCu,
        DVT: formData.dvt,
        Co_So_Kho: parseInt(formData.coSoKho) || 0,
        Ghi_Chu: formData.ghiChu
      })
    })
      .then(response => {
        if (response.ok) {
          alert('Cập nhật thành công!');
          loadData();
        } else {
          return response.text().then(text => {
            alert(`Lỗi cập nhật: HTTP ${response.status} - ${text}`);
          });
        }
      })
      .catch(error => {
        alert(`Lỗi khi cập nhật: ${error.message}`);
      });
  };

  return (
    <div className="admin-layout">
      {/* THANH MENU TOP */}
      <div className="top-menu">
        <button onClick={handleLogout} className="menu-btn">Đăng nhập (Thoát)</button>

        <div className="dropdown" onMouseEnter={() => setShowMenu(true)} onMouseLeave={() => setShowMenu(false)}>
          <button className="menu-btn">Chức năng ▼</button>
          {showMenu && (
            <div className="dropdown-content">
              <a onClick={() => {}}>Danh mục dụng cụ CNK</a>
              <a onClick={() => navigate('/review')}>Duyệt đăng ký dụng cụ</a>
            </div>
          )}
        </div>
      </div>

      <div className="main-content">
        {/* BẢNG DỮ LIỆU */}
        <div className="group-box table-section">
          <h3>Danh sách Dụng cụ (SQL)</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên Dụng Cụ</th>
                <th>ĐVT</th>
                <th>Cơ số kho</th>
                <th>Sẵn có</th>
                <th>Trạng thái</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {equipments.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => handleRowClick(item)}
                  className={selectedItem?.id === item.id ? 'selected-row' : ''}
                >
                  <td>{item.id}</td>
                  <td>{item.tenDungCu}</td>
                  <td>{item.dvt}</td>
                  <td>{item.coSoKho}</td>
                  <td>{item.sanCo}</td>
                  <td>{item.trangThai}</td>
                  <td>{item.ghiChu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FORM CHI TIẾT */}
        <div className="group-box form-section">
          <h3>Chi tiết Dụng cụ</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Mã dụng cụ (ID):</label>
              <input
                type="text"
                name="id"
                value={formData.id || ''}
                readOnly
                placeholder="Tự động"
                disabled
              />
            </div>
            <div className="form-group">
              <label>Tên dụng cụ:</label>
              <input
                type="text"
                name="tenDungCu"
                value={formData.tenDungCu}
                onChange={handleInputChange}
                placeholder="Nhập tên dụng cụ"
                className="large-input"
              />
            </div>
            <div className="form-group">
              <label>Đơn vị tính:</label>
              <input
                type="text"
                name="dvt"
                value={formData.dvt}
                onChange={handleInputChange}
                placeholder="Nhập đơn vị tính"
              />
            </div>
            <div className="form-group">
              <label>Cơ số kho:</label>
              <input
                type="number"
                name="coSoKho"
                value={formData.coSoKho}
                onChange={handleInputChange}
                placeholder="Nhập cơ số kho"
              />
            </div>
            <div className="form-group">
              <label>Ghi chú:</label>
              <input
                type="text"
                name="ghiChu"
                value={formData.ghiChu}
                onChange={handleInputChange}
                placeholder="Nhập ghi chú"
              />
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="button-group">
            <button className="btn btn-add" onClick={handleAdd}>
              {isAdding ? 'Lưu mới' : 'Thêm'}
            </button>
            <button className="btn btn-update" onClick={handleUpdate}>Cập nhật</button>
            <button className="btn btn-delete" onClick={handleDelete}>Xóa</button>
          </div>
        </div>
      </div>
    </div>
  );
}
