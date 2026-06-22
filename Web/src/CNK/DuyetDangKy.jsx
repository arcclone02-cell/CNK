import { useState, useEffect, useCallback } from 'react';
import './DuyetDangKy.css';

const DuyetDangKy = () => {
  'use no memo';
  // === STATES ===
  const [khoaChuaDuyet, setKhoaChuaDuyet] = useState([]);
  const [khoaDaDuyet, setKhoaDaDuyet] = useState([]);
  const [donDangKyList, setDonDangKyList] = useState([]);
  const [chiTietDungCu, setChiTietDungCu] = useState([]);
  const [selectedKhoaId, setSelectedKhoaId] = useState(null);
  const [selectedDangKyId, setSelectedDangKyId] = useState(null);
  const [selectedKhoaTen, setSelectedKhoaTen] = useState('');
  const [selectedChiTietIndex, setSelectedChiTietIndex] = useState(null);
  const [printKhoaIds, setPrintKhoaIds] = useState(new Set());
  const [printData, setPrintData] = useState([]);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:5198/api';

  // === FETCH FUNCTIONS ===
  const fetchChiTietDungCu = useCallback(async (dangKyId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/duyetdangky/chiTiet/${dangKyId}`);
      if (!response.ok) throw new Error('Lỗi tải chi tiết dụng cụ');
      const data = await response.json();
      setChiTietDungCu(data);
      setSelectedChiTietIndex(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  const fetchKhoaChuaDuyet = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/duyetdangky/khoaChuaDuyet`);
      if (!response.ok) throw new Error('Lỗi tải danh sách khoa chưa duyệt');
      const data = await response.json();
      setKhoaChuaDuyet(data);
    } catch (err) {
      setError(err.message);
    }
  }, [API_URL]);

  const fetchKhoaDaDuyet = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/duyetdangky/khoaDaDuyet`);
      if (!response.ok) throw new Error('Lỗi tải danh sách khoa đã duyệt');
      const data = await response.json();
      setKhoaDaDuyet(data);
    } catch (err) {
      setError(err.message);
    }
  }, [API_URL]);

  const fetchDonDangKyByKhoa = useCallback(async (khoaId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/duyetdangky/donDangKy/${khoaId}`);
      if (!response.ok) throw new Error('Lỗi tải danh sách đơn đăng ký');
      const data = await response.json();
      setDonDangKyList(data);
      if (data.length > 0) {
        setSelectedDangKyId(data[0].id);
        await fetchChiTietDungCu(data[0].id);
      } else {
        setChiTietDungCu([]);
        setSelectedDangKyId(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [API_URL, fetchChiTietDungCu]);

  useEffect(() => {
    fetchKhoaChuaDuyet();
    fetchKhoaDaDuyet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // === HANDLERS ===

  // Click khoa (cả chưa duyệt lẫn đã duyệt)
  const handleKhoaClick = (khoaId, tenKhoa) => {
    setSelectedKhoaId(khoaId);
    setSelectedKhoaTen(tenKhoa);
    setChiTietDungCu([]);
    setSelectedDangKyId(null);
    setSelectedChiTietIndex(null);
    fetchDonDangKyByKhoa(khoaId);
  };

  const handleDonDangKyClick = (dangKyId) => {
    setSelectedDangKyId(dangKyId);
    setSelectedChiTietIndex(null);
    fetchChiTietDungCu(dangKyId);
  };

  // Click vào hàng dụng cụ → chọn và tự điền SL duyệt = SL yêu cầu
  const handleChiTietRowClick = (index) => {
    setSelectedChiTietIndex(index);
    const updatedList = [...chiTietDungCu];
    if (updatedList[index].slDuyet === 0) {
      updatedList[index].slDuyet = updatedList[index].slYeuCau;
      updatedList[index].gui = true;
      setChiTietDungCu(updatedList);
    }
  };

  const handleSLDuyetChange = (index, value) => {
    const updatedList = [...chiTietDungCu];
    updatedList[index].slDuyet = parseInt(value) || 0;
    setChiTietDungCu(updatedList);
  };

  const handleGuiChange = (index) => {
    const updatedList = [...chiTietDungCu];
    updatedList[index].gui = !updatedList[index].gui;
    setChiTietDungCu(updatedList);
  };

  const handleGhiChuKhoaChange = (index, value) => {
    const updatedList = [...chiTietDungCu];
    updatedList[index].ghiChuKhoa = value;
    setChiTietDungCu(updatedList);
  };

  // Duyệt từng dòng dụng cụ riêng lẻ
  const handleDuyetTungDongCu = async (e, index) => {
    e.stopPropagation();
    const item = chiTietDungCu[index];
    const slDuyetMoi = item.slDuyet > 0 ? item.slDuyet : item.slYeuCau;
    try {
      const response = await fetch(`${API_URL}/duyetdangky/capNhatChiTiet/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          SL_Duyet: slDuyetMoi,
          Gui: true,
          Ghi_Chu_Khoa: item.ghiChuKhoa || '',
          Ly_Do_Tu_Choi: ''
        })
      });
      if (!response.ok) throw new Error('Lỗi khi duyệt');
      const updatedList = [...chiTietDungCu];
      updatedList[index] = { ...updatedList[index], slDuyet: slDuyetMoi, gui: true, daDuyet: true };
      setChiTietDungCu(updatedList);
    } catch (err) {
      alert('Lỗi duyệt dụng cụ: ' + err.message);
    }
  };

  // Toggle checkbox chọn khoa để in
  const handlePrintToggle = (e, khoaId) => {
    e.stopPropagation();
    setPrintKhoaIds(prev => {
      const next = new Set(prev);
      if (next.has(khoaId)) next.delete(khoaId);
      else next.add(khoaId);
      return next;
    });
  };

  // In danh sách: fetch dữ liệu tất cả khoa được chọn
  const handlePrint = async () => {
    if (printKhoaIds.size === 0) {
      alert('Vui lòng chọn ít nhất một khoa để in!');
      return;
    }
    try {
      setLoading(true);
      const allKhoa = [...khoaChuaDuyet, ...khoaDaDuyet];
      const result = [];

      for (const khoaId of printKhoaIds) {
        const khoa = allKhoa.find(k => k.id === khoaId);
        const ordersRes = await fetch(`${API_URL}/duyetdangky/donDangKy/${khoaId}`);
        const orders = await ordersRes.json();
        const khoaData = { tenKhoa: khoa?.tenKhoa || `Khoa ${khoaId}`, orders: [] };

        for (const order of orders) {
          const detailRes = await fetch(`${API_URL}/duyetdangky/chiTiet/${order.id}`);
          const details = await detailRes.json();
          khoaData.orders.push({ ...order, details });
        }
        result.push(khoaData);
      }

      setPrintData(result);
      setShowPrintModal(true);
    } catch (err) {
      alert('Lỗi khi tải dữ liệu in: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLuu = async () => {
    if (!selectedDangKyId) { alert('Vui lòng chọn đơn đăng ký để lưu!'); return; }
    try {
      setLoading(true);
      const data = chiTietDungCu.map(item => ({
        chiTietDangKyID: item.id,
        SL_Duyet: item.slDuyet,
        Gui: item.gui,
        Ghi_Chu_Khoa: item.ghiChuKhoa || '',
        Ly_Do_Tu_Choi: item.lyDoTuChoi || ''
      }));
      const response = await fetch(`${API_URL}/duyetdangky/luu/${selectedDangKyId}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Lỗi khi lưu dữ liệu');
      alert('Lưu thành công!');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDuyet = async () => {
    if (!selectedDangKyId) { alert('Vui lòng chọn đơn đăng ký để duyệt!'); return; }
    if (!window.confirm('Xác nhận duyệt đơn này?')) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/duyetdangky/duyet/${selectedDangKyId}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Lỗi khi duyệt đơn');
      alert('Duyệt đơn thành công!');
      await fetchKhoaChuaDuyet();
      await fetchKhoaDaDuyet();
      if (selectedKhoaId) fetchDonDangKyByKhoa(selectedKhoaId);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTuChoi = async () => {
    if (!selectedDangKyId) { alert('Vui lòng chọn đơn đăng ký để từ chối!'); return; }
    const lyDo = prompt('Nhập lý do từ chối:');
    if (!lyDo) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/duyetdangky/tuChoi/${selectedDangKyId}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lyDo })
      });
      if (!response.ok) throw new Error('Lỗi khi từ chối đơn');
      alert('Từ chối đơn thành công!');
      await fetchKhoaChuaDuyet();
      await fetchKhoaDaDuyet();
      if (selectedKhoaId) fetchDonDangKyByKhoa(selectedKhoaId);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return <div className="app-container"><div className="error-message">Lỗi: {error} <button onClick={() => setError(null)}>Đóng</button></div></div>;
  }

  return (
    <div className="app-container">
      {loading && <div className="loading">Đang tải dữ liệu...</div>}

      {/* === PRINT MODAL === */}
      {showPrintModal && (
        <div className="print-modal-overlay">
          <div className="print-modal">
            <div className="print-modal-header no-print">
              <h2>Danh sách đăng ký dụng cụ</h2>
              <div className="print-modal-actions">
                <button className="btn-print-now" onClick={() => window.print()}>🖨️ In ngay</button>
                <button className="btn-close-modal" onClick={() => setShowPrintModal(false)}>✕ Đóng</button>
              </div>
            </div>

            <div className="print-content" id="printContent">
              <div className="print-title">
                <h2>DANH SÁCH ĐĂNG KÝ DỤNG CỤ CNK</h2>
                <p>Ngày in: {new Date().toLocaleDateString('vi-VN')}</p>
              </div>

              {printData.map((khoa, ki) => (
                <div key={ki} className="print-khoa-section">
                  <h3 className="print-khoa-title">KHOA: {khoa.tenKhoa.toUpperCase()}</h3>
                  {khoa.orders.map((order, oi) => (
                    <div key={oi} className="print-order">
                      <p className="print-order-info">
                        Đơn #{order.id} | Người gửi: {order.nguoiGui} |
                        Ngày: {new Date(order.ngayDangKy).toLocaleDateString('vi-VN')} |
                        Trạng thái: <strong>{order.trangThai}</strong>
                      </p>
                      <table className="print-table">
                        <thead>
                          <tr>
                            <th>STT</th>
                            <th>Tên dụng cụ</th>
                            <th>ĐVT</th>
                            <th>SL yêu cầu</th>
                            <th>SL duyệt</th>
                            <th>Ghi chú</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.details.map((d, di) => (
                            <tr key={di}>
                              <td>{di + 1}</td>
                              <td>{d.tenDungCu}</td>
                              <td>{d.dvt}</td>
                              <td>{d.slYeuCau}</td>
                              <td>{d.slDuyet}</td>
                              <td>{d.ghiChuKhoa || ''}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                  {khoa.orders.length === 0 && <p>Không có đơn đăng ký.</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === MAIN PANEL === */}
      <div className="window-panel">
        <div className="window-header">Duyệt Đăng Ký Dụng Cụ</div>

        {/* Top Controls */}
        <div className="top-controls">
          <div>
            <label>Ngày: </label>
            <input type="date" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="action-buttons">
            <button onClick={handleLuu} disabled={loading || !selectedDangKyId}>Lưu</button>
            <button onClick={handleDuyet} disabled={loading || !selectedDangKyId} className="btn-duyet">Duyệt</button>
            <button onClick={handleTuChoi} disabled={loading || !selectedDangKyId} className="btn-tuchoi">Từ chối</button>
            <button onClick={handlePrint} disabled={loading} className="btn-in">🖨️ In ({printKhoaIds.size})</button>
            <button onClick={() => window.history.back()}>Thoát</button>
          </div>
        </div>

        {/* Main Body */}
        <div className="main-content">

          {/* LEFT PANEL */}
          <div className="left-panel">

            {/* Bảng CHƯA DUYỆT */}
            <div className="table-container">
              <div className="table-header-title">Danh sách khoa chưa duyệt</div>
              <table>
                <thead>
                  <tr>
                    <th width="30px" title="Chọn để in">In</th>
                    <th width="40px">Mã</th>
                    <th>Tên khoa</th>
                    <th width="50px">Số đơn</th>
                  </tr>
                </thead>
                <tbody>
                  {khoaChuaDuyet.length > 0 ? (
                    khoaChuaDuyet.map(k => (
                      <tr
                        key={`cd-${k.id}`}
                        className={selectedKhoaId === k.id ? 'row-selected' : 'row-chuaduyet'}
                        onClick={() => handleKhoaClick(k.id, k.tenKhoa)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td onClick={e => handlePrintToggle(e, k.id)} className="checkbox-center">
                          <input type="checkbox" checked={printKhoaIds.has(k.id)} onChange={() => {}} />
                        </td>
                        <td>{k.id}</td>
                        <td>{k.tenKhoa}</td>
                        <td style={{ textAlign: 'center' }}>{k.soLuongDon}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', color: '#888' }}>Không có dữ liệu</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bảng ĐÃ DUYỆT */}
            <div className="table-container">
              <div className="table-header-title">Danh sách khoa đã duyệt</div>
              <table>
                <thead>
                  <tr>
                    <th width="30px" title="Chọn để in">In</th>
                    <th width="40px">Mã</th>
                    <th>Tên khoa</th>
                    <th width="50px">Số đơn</th>
                  </tr>
                </thead>
                <tbody>
                  {khoaDaDuyet.length > 0 ? (
                    khoaDaDuyet.map(k => (
                      <tr
                        key={`dd-${k.id}`}
                        className={selectedKhoaId === k.id ? 'row-selected' : ''}
                        onClick={() => handleKhoaClick(k.id, k.tenKhoa)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td onClick={e => handlePrintToggle(e, k.id)} className="checkbox-center">
                          <input type="checkbox" checked={printKhoaIds.has(k.id)} onChange={() => {}} />
                        </td>
                        <td>{k.id}</td>
                        <td>{k.tenKhoa}</td>
                        <td style={{ textAlign: 'center' }}>{k.soLuongDon}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', color: '#888' }}>Không có dữ liệu</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bảng danh sách ĐƠN của khoa được chọn */}
            {donDangKyList.length > 0 && (
              <div className="table-container">
                <div className="table-header-title">Đơn đăng ký — {selectedKhoaTen}</div>
                <table>
                  <thead>
                    <tr>
                      <th width="55px">Mã đơn</th>
                      <th>Người gửi</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donDangKyList.map(d => (
                      <tr
                        key={`dk-${d.id}`}
                        className={selectedDangKyId === d.id ? 'row-selected' : ''}
                        onClick={() => handleDonDangKyClick(d.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>{d.id}</td>
                        <td>{d.nguoiGui}</td>
                        <td>
                          <span className={`badge ${d.trangThai === 'Đã duyệt' ? 'badge-ok' : d.trangThai === 'Từ chối' ? 'badge-no' : 'badge-wait'}`}>
                            {d.trangThai}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* RIGHT PANEL — chi tiết dụng cụ */}
          <div className="right-panel">
            <div className="right-header-info">
              <span>Khoa: <strong>{selectedKhoaTen || '—'}</strong></span>
              <span>Đơn #: <strong>{selectedDangKyId || '—'}</strong></span>
              {selectedChiTietIndex !== null && (
                <span className="hint-text">Đã chọn: {chiTietDungCu[selectedChiTietIndex]?.tenDungCu}</span>
              )}
            </div>

            <div className="table-scroll-wrapper">
              <table className="chi-tiet-table">
                <thead>
                  <tr>
                    <th width="30px">#</th>
                    <th>Tên dụng cụ</th>
                    <th width="50px">ĐVT</th>
                    <th width="65px">SL yêu cầu</th>
                    <th width="75px">SL duyệt</th>
                    <th width="40px">Gửi</th>
                    <th>Ghi chú khoa</th>
                    <th>Ghi chú riêng</th>
                    <th width="70px">Duyệt</th>
                  </tr>
                </thead>
                <tbody>
                  {chiTietDungCu.length > 0 ? (
                    chiTietDungCu.map((item, index) => (
                      <tr
                        key={index}
                        className={selectedChiTietIndex === index ? 'row-selected' : index % 2 !== 0 ? 'row-alt' : ''}
                        onClick={() => handleChiTietRowClick(index)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ textAlign: 'center' }}>{index + 1}</td>
                        <td>{item.tenDungCu}</td>
                        <td>{item.dvt}</td>
                        <td style={{ textAlign: 'center' }}>{item.slYeuCau}</td>
                        <td>
                          <input
                            type="number"
                            value={item.slDuyet}
                            min={0}
                            max={item.slYeuCau}
                            onClick={e => e.stopPropagation()}
                            onChange={(e) => handleSLDuyetChange(index, e.target.value)}
                            style={{ width: '60px' }}
                          />
                        </td>
                        <td className="checkbox-center">
                          <input
                            type="checkbox"
                            checked={item.gui}
                            onClick={e => e.stopPropagation()}
                            onChange={() => handleGuiChange(index)}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={item.ghiChuKhoa || ''}
                            onClick={e => e.stopPropagation()}
                            onChange={(e) => handleGhiChuKhoaChange(index, e.target.value)}
                            style={{ width: '100%' }}
                          />
                        </td>
                        <td style={{ color: '#666', fontSize: '12px' }}>{item.ghiChuRieng || ''}</td>
                        <td className="checkbox-center">
                          {item.slDuyet > 0 && item.gui ? (
                            <span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '16px' }} title="Đã duyệt">✓</span>
                          ) : (
                            <button
                              onClick={(e) => handleDuyetTungDongCu(e, index)}
                              style={{ padding: '2px 6px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}
                            >Duyệt</button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', color: '#888', padding: '20px' }}>
                        {selectedKhoaId ? 'Chọn đơn đăng ký để xem chi tiết' : 'Chọn khoa để bắt đầu'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DuyetDangKy;