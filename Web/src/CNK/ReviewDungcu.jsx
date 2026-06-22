import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReviewDungcu.css';

export default function ReviewDungcu() {
  const navigate = useNavigate();
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showMenu, setShowMenu] = useState(false);
  
  // Danh sách khoa
  const [unapprovedDepts, setUnapprovedDepts] = useState([]);
  const [approvedDepts, setApprovedDepts] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  
  // Danh sách dụng cụ của khoa được chọn
  const [deptEquipments, setDeptEquipments] = useState([]);
  
  // Chức năng chọn khoa để in
  const [numberDeptsToSelect, setNumberDeptsToSelect] = useState(1);
  const [selectedDeptsForPrint, setSelectedDeptsForPrint] = useState([]);
  const [showSelectDepts, setShowSelectDepts] = useState(false);

  // Hàm load dữ liệu từ API
  const loadData = () => {
    fetch('http://localhost:5198/api/dungcu')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        // Tạo danh sách khoa từ dữ liệu
        const deptsMap = {};
        data.forEach(item => {
          const dept = item.khoaMuon || 'Chưa xác định';
          if (!deptsMap[dept]) {
            deptsMap[dept] = {
              name: dept,
              approved: false,
              equipments: []
            };
          }
          deptsMap[dept].equipments.push(item);
        });

        const allDepts = Object.values(deptsMap);
        const unapproved = allDepts.filter(d => !d.approved);
        const approved = allDepts.filter(d => d.approved);

        setUnapprovedDepts(unapproved);
        setApprovedDepts(approved);
      })
      .catch(error => {
        console.error("Lỗi tải dữ liệu:", error.message);
        alert(`Lỗi tải dữ liệu: ${error.message}`);
      });
  };

  // Gọi dữ liệu khi component load
  useEffect(() => {
    loadData();
  }, []);

  // Hàm xử lý đăng xuất
  const handleLogout = () => {
    navigate('/');
  };

  // Hàm xử lý chọn khoa
  const handleSelectDept = (dept) => {
    setSelectedDept(dept);
    setDeptEquipments(dept.equipments);
  };

  // Hàm phê duyệt khoa
  const handleApproveDept = (dept) => {
    setUnapprovedDepts(prev => prev.filter(d => d.name !== dept.name));
    setApprovedDepts(prev => [...prev, { ...dept, approved: true }]);
    if (selectedDept?.name === dept.name) {
      setSelectedDept(null);
      setDeptEquipments([]);
    }
  };

  // Hàm in tờ kiểm
  const handlePrintSheet = () => {
    if (selectedDeptsForPrint.length === 0) {
      alert("Vui lòng chọn các khoa!");
      return;
    }
    alert(`In tờ kiểm cho ${selectedDeptsForPrint.length} khoa`);
    setShowSelectDepts(false);
    setSelectedDeptsForPrint([]);
  };

  return (
    <div className="review-layout">
      {/* THANH MENU TOP */}
      <div className="top-menu-review">
        <button onClick={handleLogout} className="menu-btn">Danh mục (Thoát)</button>
        
        <div className="dropdown" onMouseEnter={() => setShowMenu(true)} onMouseLeave={() => setShowMenu(false)}>
          <button className="menu-btn">Chức năng ▾</button>
          {showMenu && (
            <div className="dropdown-content">
              <a onClick={() => navigate('/admin')}>Danh mục dụng cụ CNK</a>
              <a>Duyệt đăng ký dụng cụ</a>
            </div>
          )}
        </div>
      </div>

      <div className="review-container">
        {/* BÊN TRÁI - DANH SÁCH KHOA (1/3) */}
        <div className="left-panel">
          {/* Danh sách khoa chưa duyệt */}
          <div className="group-box">
            <h3>Danh sách khoa chưa duyệt</h3>
            <div className="dept-list">
              {unapprovedDepts.map((dept, idx) => (
                <div key={idx} className="dept-item">
                  <div 
                    className={`dept-name ${selectedDept?.name === dept.name ? 'selected' : ''}`}
                    onClick={() => handleSelectDept(dept)}
                  >
                    {dept.name}
                  </div>
                  <button 
                    className="approve-btn"
                    onClick={() => handleApproveDept(dept)}
                    title="Phê duyệt khoa"
                  >
                    ✓
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Danh sách khoa đã duyệt */}
          <div className="group-box">
            <h3>Danh sách khoa đã duyệt</h3>
            <div className="dept-list-approved">
              {approvedDepts.map((dept, idx) => (
                <div key={idx} className="dept-item-approved">
                  {dept.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BÊN PHẢI - CHI TIẾT DỤNG CỤ (2/3) */}
        <div className="right-panel">
          {/* Header với tiêu đề và ngày */}
          <div className="top-header-review">
            <div className="header-left">
              <h2>Duyệt Đăng Ký Dụng Cụ</h2>
            </div>
            <div className="header-right">
              <label>Ngày:</label>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="date-input"
              />
            </div>
          </div>

          {/* Chọn danh sách khoa in */}
          <div className="print-control-section">
            <div className="select-dept-info">Chọn danh sách khoa in</div>
            <div className="select-dept-input-group">
              <label>Chọn số khoa:</label>
              <select 
                value={numberDeptsToSelect}
                onChange={(e) => {
                  setNumberDeptsToSelect(Number(e.target.value));
                  setSelectedDeptsForPrint([]);
                }}
                className="number-select"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} khoa</option>
                ))}
              </select>
              <button 
                className="btn-print-new"
                onClick={() => setShowSelectDepts(true)}
                disabled={unapprovedDepts.length === 0}
              >
                In TK Mới
              </button>
            </div>
            
            {/* Hiển thị danh sách khoa chưa duyệt khi số khoa được chọn */}
            {numberDeptsToSelect > 0 && (
              <div className="dept-selection-list">
                <div className="dept-list-label">
                  Chọn {numberDeptsToSelect} khoa ({selectedDeptsForPrint.length}/{numberDeptsToSelect}):
                </div>
                <div className="dept-checkboxes">
                  {unapprovedDepts.map((dept, idx) => (
                    <label key={idx} className="dept-checkbox">
                      <input 
                        type="checkbox"
                        checked={selectedDeptsForPrint.some(d => d.name === dept.name)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            if (selectedDeptsForPrint.length < numberDeptsToSelect) {
                              setSelectedDeptsForPrint(prev => [...prev, dept]);
                            } else {
                              alert(`Bạn chỉ có thể chọn ${numberDeptsToSelect} khoa`);
                              e.target.checked = false;
                            }
                          } else {
                            setSelectedDeptsForPrint(prev => prev.filter(d => d.name !== dept.name));
                          }
                        }}
                        disabled={selectedDeptsForPrint.length >= numberDeptsToSelect && !selectedDeptsForPrint.some(d => d.name === dept.name)}
                      />
                      <span>{dept.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chọn loại */}
          <div className="type-selection-section">
            <div className="type-label">Chọn Loại</div>
            <div className="type-options">
              <label className="radio-option">
                <input type="radio" name="type" value="inox" defaultChecked />
                Inox
              </label>
              <label className="radio-option">
                <input type="radio" name="type" value="nhua" />
                Nhựa
              </label>
            </div>
            <input type="text" className="type-input" placeholder="" />
            <label className="check-option">
              <input type="checkbox" />
              check hôi
            </label>
          </div>

          {/* Tên khoa đang xem */}
          <div className="selected-dept-name">
            <strong>Tên khoa đang xem:</strong> <span className="dept-name-value">{selectedDept ? selectedDept.name : 'Hội sức sơ sinh'}</span>
          </div>

          {/* Danh sách dụng cụ */}
          <div className="group-box equipments-box">
            <h3>Hội sức sơ sinh</h3>
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>Mã D.Cu</th>
                  <th>Tên dụng cụ</th>
                  <th>S.L</th>
                  <th>S.L duyệt</th>
                  <th>Ghi chú số</th>
                  <th>Khoa</th>
                  <th>Ghi chú Khoa</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {deptEquipments.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.maDungCu}</td>
                    <td>{item.tenDungCu}</td>
                    <td>{item.soLuongMuon}</td>
                    <td><input type="checkbox" /></td>
                    <td><input type="checkbox" /></td>
                    <td><input type="checkbox" /></td>
                    <td><input type="checkbox" /></td>
                    <td>{item.ghiChu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL - CHỌN KHOA ĐỂ IN */}
      {showSelectDepts && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Chọn {numberDeptsToSelect} khoa để in tờ kiểm</h3>
              <button className="close-btn" onClick={() => setShowSelectDepts(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="modal-dept-list">
                {selectedDeptsForPrint.map((dept, idx) => (
                  <div key={idx} className="modal-dept-item">
                    <span>{idx + 1}. {dept.name}</span>
                    <button 
                      className="remove-btn"
                      onClick={() => setSelectedDeptsForPrint(prev => prev.filter(d => d.name !== dept.name))}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-confirm" onClick={() => {
                if (selectedDeptsForPrint.length === numberDeptsToSelect) {
                  alert(`In tờ kiểm cho ${selectedDeptsForPrint.length} khoa`);
                  setShowSelectDepts(false);
                } else {
                  alert(`Vui lòng chọn đủ ${numberDeptsToSelect} khoa`);
                }
              }}>In</button>
              <button className="btn-cancel" onClick={() => setShowSelectDepts(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
