import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './User.css';

export default function UserDashboard() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    const userInfo = localStorage.getItem('user');
    if (!userInfo) {
      navigate('/');
      return null;
    }
    return JSON.parse(userInfo);
  }, [navigate]);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [equipmentList, setEquipmentList] = useState([]);
  const [registeredEquipments, setRegisteredEquipments] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [showMenu, setShowMenu] = useState(false);

  const [formData, setFormData] = useState({
    maDungCu: '',
    tenDungCu: '',
    ghiChu: '',
    sl: 1,
    loai: 'inox',
    khoa: false,
    gui: false
  });

  const loadEquipments = () => {
    fetch('http://localhost:5198/api/dungcu')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(data => {
        setEquipmentList(data);
      })
      .catch(error => {
        console.error('Lỗi tải dữ liệu:', error.message);
        alert(`Lỗi tải dữ liệu: ${error.message}`);
      });
  };

  useEffect(() => {
    loadEquipments();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleSelectEquipment = (equipment) => {
    setSelectedEquipment(equipment);
    setFormData({
      maDungCu: String(equipment.id),
      tenDungCu: equipment.tenDungCu,
      ghiChu: equipment.ghiChu || '',
      sl: 1,
      loai: 'inox',
      khoa: false,
      gui: false
    });
  };

  const handleAddEquipment = () => {
    if (!selectedEquipment) {
      alert('Vui lòng chọn dụng cụ từ danh sách!');
      return;
    }
    const newItem = {
      id: Date.now(),
      dungCuId: selectedEquipment.id,
      maDungCu: String(selectedEquipment.id),
      tenDungCu: formData.tenDungCu,
      ghiChu: formData.ghiChu,
      sl: parseInt(formData.sl) || 1,
      loai: formData.loai,
      khoa: formData.khoa,
      gui: formData.gui
    };
    setRegisteredEquipments([...registeredEquipments, newItem]);
    setFormData({ maDungCu: '', tenDungCu: '', ghiChu: '', sl: 1, loai: 'inox', khoa: false, gui: false });
    setSelectedEquipment(null);
  };

  const handleUpdateEquipment = () => {
    if (!selectedEquipment) {
      alert('Vui lòng chọn dụng cụ từ danh sách đăng ký');
      return;
    }
    setRegisteredEquipments(prev => prev.map(item =>
      item.id === selectedEquipment.id
        ? { ...item, ghiChu: formData.ghiChu, sl: parseInt(formData.sl) || 1, loai: formData.loai, khoa: formData.khoa, gui: formData.gui }
        : item
    ));
    alert('Cập nhật thành công');
  };

  const handleDeleteEquipment = () => {
    if (!selectedEquipment) {
      alert('Vui lòng chọn dụng cụ để xóa');
      return;
    }
    setRegisteredEquipments(prev => prev.filter(item => item.id !== selectedEquipment.id));
    setSelectedEquipment(null);
    setFormData({ maDungCu: '', tenDungCu: '', ghiChu: '', sl: 1, loai: 'inox', khoa: false, gui: false });
  };

  const handleClearText = () => {
    setFormData({ maDungCu: '', tenDungCu: '', ghiChu: '', sl: 1, loai: 'inox', khoa: false, gui: false });
    setSelectedEquipment(null);
  };

  const handleSelectRegisteredRow = (item) => {
    setSelectedEquipment(item);
    setFormData({
      maDungCu: item.maDungCu,
      tenDungCu: item.tenDungCu,
      ghiChu: item.ghiChu,
      sl: item.sl,
      loai: item.loai,
      khoa: item.khoa || false,
      gui: item.gui || false
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGuiDon = async () => {
    if (registeredEquipments.length === 0) {
      alert('Vui lòng thêm dụng cụ vào danh sách trước khi gửi đơn!');
      return;
    }
    if (!user) return;

    const khoaId = parseInt(user.ghiChu);
    if (!khoaId || isNaN(khoaId)) {
      alert('Không xác định được thông tin khoa. Vui lòng đăng nhập lại!');
      return;
    }

    try {
      const body = {
        khoaId: khoaId,
        nguoiGui: user.TaiKhoan || user.taiKhoan || user.role || '',
        items: registeredEquipments.map(item => ({
          dungCuId: item.dungCuId,
          soLuong: item.sl,
          ghiChu: item.ghiChu || ''
        }))
      };

      const response = await fetch('http://localhost:5198/api/duyetdangky/taoDon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText);
      }

      alert('Gửi đơn thành công!');
      setRegisteredEquipments([]);
      setSelectedEquipment(null);
    } catch (error) {
      alert('Lỗi gửi đơn: ' + error.message);
      console.error(error);
    }
  };

  return (
    <div className="user-layout">
      {/* HEADER */}
      <div className="user-header">
        <h1>HỆ THỐNG QUẢN LÝ LỄ BỆNH VIỆN</h1>
      </div>

      {/* MENU BAR */}
      <div className="user-menu-bar">
        <button className="menu-item">Hệ Thống</button>
        <button className="menu-item">Danh Mục</button>
        <div className="dropdown" onMouseEnter={() => setShowMenu(true)} onMouseLeave={() => setShowMenu(false)}>
          <button className="menu-item">Chức Năng ▼</button>
          {showMenu && (
            <div className="dropdown-content">
              <a onClick={handleLogout}>Đăng xuất</a>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="user-main-content">
        <div className="user-title">
          <h2>Đăng Ký Đổi Dụng Cụ CNK</h2>
          <div className="user-info">
            {user && <span>Khoa: <strong>{user.taiKhoan}</strong></span>}
          </div>
        </div>

        <div className="user-container">
          {/* BÊN TRÁI - DANH SÁCH DỤNG CỤ */}
          <div className="user-left-panel">
            <div className="warning-box">
              <p className="warning-text">Chỉ check quả khi D.cu của khoa CNK xin</p>
            </div>

            <div className="equipment-list-box">
              <h3>Danh sách dụng cụ</h3>
              <table className="equipment-list-table">
                <thead>
                  <tr>
                    <th>Mã D. Cụ</th>
                    <th>Tên dụng cụ</th>
                    <th>Hiện có</th>
                  </tr>
                </thead>
                <tbody>
                  {equipmentList.map((item, idx) => (
                    <tr
                      key={idx}
                      onClick={() => handleSelectEquipment(item)}
                      className={selectedEquipment?.id === item.id ? 'selected-row' : ''}
                    >
                      <td>{item.id}</td>
                      <td>{item.tenDungCu}</td>
                      <td>{item.sanCo || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BÊN PHẢI - FORM ĐĂNG KÝ */}
          <div className="user-right-panel">
            <div className="form-top-section">
              <div className="date-group">
                <label>Ngày:</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="date-input"
                />
              </div>

              {/* ROW 1: Mã, Tên, Số lượng */}
              <div className="form-row row-1">
                <div className="form-group">
                  <label>Mã dụng cụ:</label>
                  <input type="text" name="maDungCu" value={formData.maDungCu} onChange={handleInputChange} className="form-input" readOnly />
                </div>
                <div className="form-group">
                  <label>Tên dụng cụ:</label>
                  <input type="text" name="tenDungCu" value={formData.tenDungCu} onChange={handleInputChange} className="form-input" readOnly />
                </div>
                <div className="form-group">
                  <label>Số lượng:</label>
                  <input type="number" name="sl" value={formData.sl} onChange={handleInputChange} className="form-input sl-input" min="1" />
                </div>
              </div>

              {/* ROW 2: Ghi chú */}
              <div className="form-row row-2">
                <div className="form-group full-width">
                  <label>Ghi chú:</label>
                  <input type="text" name="ghiChu" value={formData.ghiChu} onChange={handleInputChange} className="form-input" />
                </div>
              </div>

              {/* ROW 3: Phân loại dụng cụ */}
              <div className="form-row row-3">
                <div className="loai-section">
                  <div className="loai-label">Phân loại dụng cụ:</div>
                  <div className="loai-options">
                    <label className="radio-option">
                      <input type="radio" name="loai" value="nhua" checked={formData.loai === 'nhua'} onChange={handleInputChange} />
                      Nhựa
                    </label>
                    <label className="radio-option">
                      <input type="radio" name="loai" value="inox" checked={formData.loai === 'inox'} onChange={handleInputChange} />
                      Inox
                    </label>
                    <label className="radio-option">
                      <input type="radio" name="loai" value="gui" checked={formData.loai === 'gui'} onChange={handleInputChange} />
                      Gửi
                    </label>
                  </div>
                </div>
              </div>

              {/* ROW 4: Nút thao tác */}
              <div className="form-row row-4">
                <div className="action-buttons">
                  <button className="btn btn-print" title="In">In</button>
                  <button className="btn btn-clear-text" onClick={handleClearText} title="Xóa text">Xóa text</button>
                  <button className="btn btn-add" onClick={handleAddEquipment} title="Thêm">Thêm</button>
                  <button className="btn btn-update" onClick={handleUpdateEquipment} title="Cập nhật">Cập nhật</button>
                  <button className="btn btn-delete" onClick={handleDeleteEquipment} title="Xóa dòng">Xóa dòng</button>
                  <button className="btn btn-send" onClick={handleGuiDon} title="Gửi đơn" style={{ backgroundColor: '#28a745', color: 'white' }}>Gửi đơn</button>
                </div>
              </div>
            </div>

            {/* BẢNG ĐĂNG KÝ */}
            <div className="registered-table-box">
              <table className="registered-table">
                <thead>
                  <tr>
                    <th>Mã D.Cụ</th>
                    <th>Tên dụng cụ</th>
                    <th>SL</th>
                    <th>Gửi</th>
                    <th>Ghi chú</th>
                    <th>Khóa số</th>
                    <th>Loại</th>
                  </tr>
                </thead>
                <tbody>
                  {registeredEquipments.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => handleSelectRegisteredRow(item)}
                      className={selectedEquipment?.id === item.id ? 'selected-row' : ''}
                    >
                      <td>{item.maDungCu}</td>
                      <td>{item.tenDungCu}</td>
                      <td>{item.sl}</td>
                      <td>
                        <input type="checkbox" checked={item.gui} onChange={(e) => {
                          setRegisteredEquipments(prev => prev.map(i => i.id === item.id ? { ...i, gui: e.target.checked } : i));
                        }} />
                      </td>
                      <td>{item.ghiChu}</td>
                      <td>
                        <input type="checkbox" checked={item.khoa} onChange={(e) => {
                          setRegisteredEquipments(prev => prev.map(i => i.id === item.id ? { ...i, khoa: e.target.checked } : i));
                        }} />
                      </td>
                      <td>{item.loai}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
