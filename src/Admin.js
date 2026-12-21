import { useState } from "react";

// ====== CẤU HÌNH ======
const API_URL = "https://vannghimomo.onrender.com"; // đổi thành địa chỉ server của bạn
const PHONES = ["0995383598", "0993059687"]; // đổi thành 2 số điện thoại thật
const ADMIN_USER = "admin";
const ADMIN_PASS = "1";
// ======================

function Admin() {
  const [loggedIn, setLoggedIn] = useState(
    sessionStorage.getItem("admin_ok") === "1",
  );
  const STORE_ADDRESS =
    "520 Đường Điện Biên Phủ, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh";
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [phone, setPhone] = useState(PHONES[0]);
  const [sku, setSku] = useState("");
  const [info, setInfo] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Tìm kiếm sản phẩm
  const [keyword, setKeyword] = useState("");
  const [products, setProducts] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searched, setSearched] = useState(false);

  // Định dạng tiền
  const formatMoney = (value) => {
    if (value == null || !Number.isFinite(Number(value))) {
      return "Liên hệ";
    }

    return Number(value).toLocaleString("vi-VN") + " đ";
  };
  // Chọn cửa hàng
  const [stores, setStores] = useState([]);
  const [storeLoading, setStoreLoading] = useState(false);
  const [storeError, setStoreError] = useState("");
  const [storeSearched, setStoreSearched] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [storeMsg, setStoreMsg] = useState("");
  const [storeUpdating, setStoreUpdating] = useState(false);
  // ========================================
  // ĐĂNG NHẬP
  // ========================================

  const handleLogin = (e) => {
    e.preventDefault();

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      sessionStorage.setItem("admin_ok", "1");

      setLoggedIn(true);
      setLoginErr("");
      setPass("");
    } else {
      setLoginErr("Sai tài khoản hoặc mật khẩu");
    }
  };

  // ========================================
  // ĐĂNG XUẤT
  // ========================================

  const handleLogout = () => {
    sessionStorage.removeItem("admin_ok");
    setStores([]);
    setStoreError("");
    setStoreSearched(false);
    setSelectedStore(null);
    setStoreMsg("");
    setLoggedIn(false);
    setInfo(null);
    setMsg("");
    setSku("");
    setKeyword("");
    setProducts([]);
    setSearchError("");
    setSearched(false);
    setUser("");
    setPass("");
    setPhone(PHONES[0]);
  };

  // ========================================
  // TÌM KIẾM SẢN PHẨM
  // ========================================

  const searchProducts = async (e) => {
    e.preventDefault();

    if (searchLoading) return;

    if (!keyword.trim()) {
      setSearchError("Vui lòng nhập tên sản phẩm");
      return;
    }

    setSearchLoading(true);
    setSearchError("");
    setProducts([]);
    setSearched(false);

    try {
      const response = await fetch(`${API_URL}/coop-search`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          keyword: keyword.trim(),
          phone: phone,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !Array.isArray(data.products)) {
        throw new Error(data.message || "Không thể tìm kiếm sản phẩm");
      }

      setProducts(data.products);
      setSearched(true);

      console.log("✅ Số sản phẩm:", data.products.length);
    } catch (error) {
      setSearchError(error.message);
    } finally {
      setSearchLoading(false);
    }
  };

  // ========================================
  // CHỌN SẢN PHẨM
  // ========================================

  const selectProduct = (product) => {
    setSku(String(product.sku));

    setInfo({
      sku: product.sku,
      name: product.name,
      price: product.latestPrice,
      imageUrl: product.imageUrl,
      totalAvailable: product.totalAvailable,
    });

    setMsg("✅ Đã chọn sản phẩm. Bấm Cập nhật để lưu.");

    document.getElementById("sku-management")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ========================================
  // XEM SKU HIỆN TẠI
  // ========================================

  const loadCurrent = async () => {
    setLoading(true);
    setMsg("");
    setInfo(null);

    try {
      const response = await fetch(
        `${API_URL}/coop-getprice?phone=${encodeURIComponent(phone)}`,
        {
          cache: "no-store",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không lấy được SKU");
      }

      setInfo(data);
      setSku(String(data.sku));
    } catch (error) {
      setMsg("❌ " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // XEM GIÁ SKU
  // ========================================

  const previewPrice = async () => {
    if (!sku.trim()) {
      return setMsg("❌ Vui lòng nhập SKU");
    }

    setLoading(true);
    setMsg("");
    setInfo(null);

    try {
      const response = await fetch(
        `${API_URL}/coop-getprice?sku=${encodeURIComponent(sku.trim())}`,
        {
          cache: "no-store",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không lấy được giá");
      }

      setInfo(data);
    } catch (error) {
      setMsg("❌ " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // CẬP NHẬT SKU FIREBASE
  // ========================================

  const updateSku = async () => {
    if (!sku.trim()) {
      return setMsg("❌ Vui lòng nhập SKU");
    }

    setLoading(true);
    setMsg("");

    try {
      const response = await fetch(`${API_URL}/coop-updatesku`, {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          phone,
          sku: sku.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Cập nhật thất bại");
      }

      setMsg(`✅ Đã cập nhật SKU cho ${phone}`);
    } catch (error) {
      setMsg("❌ " + error.message);
    } finally {
      setLoading(false);
    }
  };
  // ========================================
  // TÌM CỬA HÀNG THEO ĐỊA CHỈ
  // ========================================

  const searchStores = async () => {
    if (storeLoading) return;

    setStoreLoading(true);
    setStoreError("");
    setStoreMsg("");
    setStores([]);
    setStoreSearched(false);

    try {
      const response = await fetch(
        `${API_URL}/coop-stores?address=${encodeURIComponent(STORE_ADDRESS)}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok || !data.success || !Array.isArray(data.stores)) {
        throw new Error(data.message || "Không thể tìm cửa hàng");
      }

      setStores(data.stores);
      setStoreSearched(true);
    } catch (error) {
      setStoreError(error.message);
    } finally {
      setStoreLoading(false);
    }
  };

  // ========================================
  // CHỌN CỬA HÀNG
  // ========================================

  const selectStore = (store) => {
    setSelectedStore(store);
    setStoreMsg("✅ Đã chọn cửa hàng. Bấm Cập nhật cửa hàng để lưu.");
  };

  // ========================================
  // CẬP NHẬT CỬA HÀNG LÊN FIREBASE
  // ========================================

  const updateStore = async () => {
    if (!selectedStore) {
      return setStoreMsg("❌ Vui lòng chọn cửa hàng");
    }

    setStoreUpdating(true);
    setStoreMsg("");

    try {
      const response = await fetch(`${API_URL}/coop-updatestore`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone,
          terminalCode: selectedStore.terminalCode,
          terminalId: selectedStore.terminalId,
          siteId: selectedStore.siteId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Cập nhật thất bại");
      }

      setStoreMsg(
        `✅ Đã cập nhật cửa hàng "${selectedStore.terminalName}" cho ${phone}`,
      );

      // Ẩn danh sách sau khi cập nhật xong
      setStores([]);
      setStoreSearched(false);
      setSelectedStore(null);
    } catch (error) {
      setStoreMsg("❌ " + error.message);
    } finally {
      setStoreUpdating(false);
    }
  };
  // ========================================
  // CSS
  // ========================================

  const styles = `
    .admin-page {
      min-height: 100vh;
      background: #f3f5f9;
      font-family: Arial, sans-serif;
      color: #172033;
      padding: 24px 16px;
      box-sizing: border-box;
      text-align: left;
    }

    .admin-page * {
      box-sizing: border-box;
    }

    .admin-container {
      max-width: 1150px;
      margin: 0 auto;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .admin-header h1 {
      font-size: 25px;
      margin: 0 0 6px;
    }

    .admin-header p {
      margin: 0;
      color: #8490a3;
      font-size: 14px;
    }

    .admin-card {
      background: white;
      border: 1px solid #e7ebf2;
      border-radius: 18px;
      padding: 24px;
      margin-bottom: 22px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.035);
    }

    .admin-card h2 {
      font-size: 19px;
      margin: 0 0 20px;
    }

    .admin-label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .admin-input {
      width: 100%;
      height: 46px;
      border: 1px solid #dce2eb;
      border-radius: 10px;
      padding: 0 14px;
      font-size: 15px;
      background: #fff;
      color: #172033;
      outline: none;
      transition: 0.2s;
    }

    .admin-input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px #dbeafe;
    }

    .admin-form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-bottom: 18px;
    }

    .admin-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .admin-btn {
      border: none;
      padding: 13px 20px;
      border-radius: 10px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      transition: 0.2s;
      white-space: nowrap;
    }

    .admin-btn:hover:not(:disabled) {
      filter: brightness(0.94);
    }

    .admin-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .admin-primary {
      background: #2563eb;
      color: white;
    }

    .admin-secondary {
      background: #edf2ff;
      color: #2563eb;
    }

    .admin-success {
      background: #059669;
      color: white;
    }

    .admin-danger {
      background: #fee2e2;
      color: #dc2626;
    }

    .admin-search {
      display: flex;
      gap: 12px;
    }

    .admin-search input {
      flex: 1;
      min-width: 0;
    }

    .admin-result-title {
      margin: 22px 0 16px;
      color: #64748b;
      font-size: 14px;
    }

    .admin-products {
      display: grid;
      grid-template-columns: repeat(auto-fill,minmax(200px,1fr));
      gap: 16px;
    }

    .admin-product {
      border: 1px solid #e5e9f0;
      border-radius: 15px;
      padding: 14px;
      background: white;
      display: flex;
      flex-direction: column;
      transition: 0.2s;
      position: relative;
      overflow: hidden;
      min-width: 0;
    }

    .admin-product:hover {
      border-color: #93b5ff;
      transform: translateY(-3px);
      box-shadow: 0 8px 20px rgba(37,99,235,0.09);
    }

    .admin-product.selected {
      border: 2px solid #2563eb;
      background: #f5f9ff;
    }

    .admin-image {
      width: 100%;
      height: 165px;
      object-fit: contain;
      background: white;
      border-radius: 10px;
      margin-bottom: 12px;
    }

    .admin-no-image {
      height: 165px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #f1f5f9;
      border-radius: 10px;
      color: #94a3b8;
      font-size: 13px;
      margin-bottom: 12px;
    }

    .admin-product-name {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.5;
      min-height: 42px;
      margin-bottom: 8px;
      overflow-wrap: anywhere;
    }

    .admin-price {
      color: #e11d48;
      font-size: 20px;
      font-weight: 700;
      margin: 6px 0 10px;
    }

    .admin-sku {
      color: #64748b;
      font-size: 12px;
      margin-bottom: 8px;
    }

    .admin-stock {
      font-size: 12px;
      font-weight: 600;
      color: #059669;
      background: #ecfdf5;
      padding: 6px 9px;
      border-radius: 7px;
      align-self: flex-start;
      margin-bottom: 15px;
    }

    .admin-stock.empty {
      color: #dc2626;
      background: #fef2f2;
    }

    .admin-stock.unknown {
      color: #64748b;
      background: #f1f5f9;
    }

    .admin-select-btn {
      width: 100%;
      margin-top: auto;
    }

    .admin-info {
      display: flex;
      gap: 16px;
      align-items: center;
      background: #f5f8ff;
      border: 1px solid #dbeafe;
      border-radius: 12px;
      padding: 16px;
      margin-top: 18px;
      overflow-wrap: anywhere;
    }

    .admin-info img {
      width: 85px;
      height: 85px;
      object-fit: contain;
      background: white;
      border-radius: 10px;
    }

    .admin-message {
      margin-top: 16px;
      border-radius: 10px;
      padding: 13px;
      font-size: 14px;
      background: #ecfdf5;
      color: #047857;
    }

    .admin-error {
      background: #fef2f2;
      color: #dc2626;
    }

    .admin-loading {
      text-align: center;
      padding: 30px;
      color: #64748b;
    }

    .admin-spinner {
      width: 35px;
      height: 35px;
      border: 3px solid #dbeafe;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: adminSpin 0.8s linear infinite;
      margin: 0 auto 12px;
    }

    @keyframes adminSpin {
      to {
        transform: rotate(360deg);
      }
    }

    .admin-login {
      max-width: 400px;
      margin: 80px auto;
      padding: 30px;
    }

    .admin-login input {
      margin-bottom: 16px;
    }
    .admin-stores {
      display: grid;
      grid-template-columns: repeat(auto-fill,minmax(260px,1fr));
      gap: 14px;
    }

    .admin-store {
      border: 1px solid #e5e9f0;
      border-radius: 14px;
      padding: 14px;
      background: white;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: 0.2s;
      min-width: 0;
    }

    .admin-store:hover {
      border-color: #93b5ff;
      box-shadow: 0 8px 20px rgba(37,99,235,0.09);
    }

    .admin-store.selected {
      border: 2px solid #2563eb;
      background: #f5f9ff;
    }

    .admin-store-name {
      font-size: 15px;
      font-weight: 700;
    }

    .admin-store-addr {
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    .admin-store-meta {
      font-size: 12px;
      color: #64748b;
    }

    .admin-store-distance {
      align-self: flex-start;
      font-size: 12px;
      font-weight: 600;
      color: #2563eb;
      background: #edf2ff;
      padding: 4px 9px;
      border-radius: 7px;
    }

    .admin-store-selected {
      background: #f5f8ff;
      border: 1px solid #dbeafe;
      border-radius: 12px;
      padding: 16px;
      margin-top: 18px;
      font-size: 14px;
      line-height: 1.7;
      overflow-wrap: anywhere;
    }
    @media (max-width: 600px) {
      .admin-page {
        padding: 16px 10px;
      }

      .admin-card {
        padding: 15px;
      }

      .admin-form-grid {
        grid-template-columns: 1fr;
      }

      .admin-header h1 {
        font-size: 21px;
      }

      .admin-products {
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 10px;
      }

      .admin-product {
        padding: 10px;
      }

      .admin-image,
      .admin-no-image {
        height: 120px;
      }

      .admin-price {
        font-size: 17px;
      }

      .admin-product-name {
        font-size: 13px;
      }

      .admin-btn {
        padding: 12px;
        font-size: 13px;
      }

      .admin-search {
        gap: 8px;
      }

      .admin-info img {
        width: 65px;
        height: 65px;
      }
    }
  `;

  // ========================================
  // GIAO DIỆN ĐĂNG NHẬP
  // ========================================

  if (!loggedIn) {
    return (
      <div className="admin-page">
        <style>{styles}</style>

        <form className="admin-card admin-login" onSubmit={handleLogin}>
          <h2>Đăng nhập quản trị</h2>

          <label className="admin-label">Tài khoản</label>

          <input
            className="admin-input"
            placeholder="Nhập tài khoản"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            required
          />

          <label className="admin-label">Mật khẩu</label>

          <input
            className="admin-input"
            type="password"
            placeholder="Nhập mật khẩu"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            required
          />

          {loginErr && (
            <div className="admin-message admin-error">{loginErr}</div>
          )}

          <button
            className="admin-btn admin-primary"
            style={{ width: "100%", marginTop: 16 }}
            type="submit"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    );
  }

  // ========================================
  // GIAO DIỆN ADMIN
  // ========================================

  return (
    <div className="admin-page">
      <style>{styles}</style>

      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1>Quản lý sản phẩm</h1>
            <p>Quản lý tài khoản và SKU</p>
          </div>

          <button
            className="admin-btn admin-danger"
            onClick={handleLogout}
            disabled={loading || searchLoading}
          >
            Đăng xuất
          </button>
        </div>
        {/* CHỌN CỬA HÀNG */}

        <div className="admin-card" id="store-management">
          <h2>Chọn cửa hàng</h2>

          <div className="admin-actions">
            <button
              className="admin-btn admin-primary"
              onClick={searchStores}
              disabled={storeLoading}
            >
              {storeLoading ? "Đang tìm..." : "Tìm cửa hàng"}
            </button>
          </div>

          {storeError && (
            <div className="admin-message admin-error">{storeError}</div>
          )}

          {storeLoading && (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              Đang tìm cửa hàng...
            </div>
          )}

          {!storeLoading && storeSearched && (
            <div className="admin-result-title">
              Tìm thấy <b>{stores.length}</b> cửa hàng
            </div>
          )}

          {!storeLoading && storeSearched && stores.length === 0 && (
            <div className="admin-loading">Không tìm thấy cửa hàng phù hợp</div>
          )}

          <div className="admin-stores">
            {stores.map((store) => {
              const selected = selectedStore?.terminalId === store.terminalId;

              return (
                <div
                  key={`${store.terminalId}-${store.siteId}`}
                  className={`admin-store ${selected ? "selected" : ""}`}
                >
                  <div className="admin-store-name">{store.terminalName}</div>

                  <div className="admin-store-addr">{store.fullAddress}</div>

                  <div className="admin-store-meta">
                    Mã: {store.terminalCode} · Terminal: {store.terminalId} ·
                    Site: {store.siteId}
                  </div>

                  {store.distance != null && (
                    <div className="admin-store-distance">
                      {store.distance} km
                    </div>
                  )}

                  <button
                    className={`admin-btn admin-select-btn ${
                      selected ? "admin-success" : "admin-primary"
                    }`}
                    style={{ marginTop: 8 }}
                    disabled={storeUpdating}
                    onClick={() => selectStore(store)}
                  >
                    {selected ? "✓ Đã chọn" : "Chọn cửa hàng"}
                  </button>
                </div>
              );
            })}
          </div>

          {selectedStore && (
            <div className="admin-store-selected">
              <div>
                <b>Cửa hàng đã chọn:</b> {selectedStore.terminalName}
              </div>
              <div>terminal: {selectedStore.terminalCode}</div>
              <div>terminalId: {selectedStore.terminalId}</div>
              <div>siteId: {selectedStore.siteId}</div>
              <div>
                Áp dụng cho tài khoản: <b>{phone}</b>
              </div>

              <div className="admin-actions" style={{ marginTop: 12 }}>
                <button
                  className="admin-btn admin-success"
                  onClick={updateStore}
                  disabled={storeUpdating}
                >
                  {storeUpdating ? "Đang xử lý..." : "Cập nhật cửa hàng"}
                </button>
              </div>
            </div>
          )}

          {storeMsg && (
            <div
              className={`admin-message ${
                storeMsg.startsWith("❌") ? "admin-error" : ""
              }`}
            >
              {storeMsg}
            </div>
          )}
        </div>
        {/* QUẢN LÝ SKU */}

        <div className="admin-card" id="sku-management">
          <h2>Cấu hình tài khoản</h2>

          <div className="admin-form-grid">
            <div>
              <label className="admin-label">Tài khoản</label>

              <select
                className="admin-input"
                value={phone}
                disabled={loading}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setInfo(null);
                  setSku("");
                  setMsg("");
                }}
              >
                {PHONES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="admin-label">Mã Sản Phẩm</label>

              <input
                className="admin-input"
                placeholder="Nhập hoặc chọn SKU bên dưới"
                value={sku}
                disabled
                onChange={(e) => {
                  setSku(e.target.value);
                  setInfo(null);
                  setMsg("");
                }}
              />
            </div>
          </div>

          <div className="admin-actions">
            <button
              className="admin-btn admin-success"
              onClick={updateSku}
              disabled={loading || !sku.trim()}
            >
              {loading ? "Đang xử lý..." : "Cập nhật sản phẩm"}
            </button>
          </div>

          {msg && (
            <div
              className={`admin-message ${
                msg.startsWith("❌") ? "admin-error" : ""
              }`}
            >
              {msg}
            </div>
          )}

          {info && (
            <div className="admin-info">
              {info.imageUrl && (
                <img src={info.imageUrl} alt={info.name || "Sản phẩm"} />
              )}

              <div>
                <div style={{ fontWeight: 600 }}>{info.name}</div>

                <div className="admin-sku" style={{ marginTop: 8 }}>
                  SKU: {info.sku}
                </div>

                <div className="admin-price">{formatMoney(info.price)}</div>

                {info.totalAvailable != null && (
                  <div style={{ fontSize: 13 }}>
                    Tồn kho: {info.totalAvailable}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* TÌM KIẾM SẢN PHẨM */}

        <div className="admin-card">
          <h2>Tìm kiếm sản phẩm</h2>

          <form className="admin-search" onSubmit={searchProducts}>
            <input
              className="admin-input"
              type="search"
              placeholder="Nhập tên sản phẩm..."
              value={keyword}
              disabled={searchLoading}
              onChange={(e) => {
                setKeyword(e.target.value);
                setSearchError("");
              }}
            />

            <button
              className="admin-btn admin-primary"
              type="submit"
              disabled={searchLoading}
            >
              {searchLoading ? "Đang tìm..." : "Tìm kiếm"}
            </button>
          </form>

          {searchError && (
            <div className="admin-message admin-error">{searchError}</div>
          )}

          {searchLoading && (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              Đang tìm kiếm sản phẩm...
            </div>
          )}

          {!searchLoading && searched && (
            <div className="admin-result-title">
              Tìm thấy <b>{products.length}</b> sản phẩm
            </div>
          )}

          {!searchLoading && searched && products.length === 0 && (
            <div className="admin-loading">Không tìm thấy sản phẩm phù hợp</div>
          )}

          {/* DANH SÁCH SẢN PHẨM */}

          <div className="admin-products">
            {products.map((product, index) => {
              const selected = String(product.sku) === sku;

              const stock = product.totalAvailable;

              return (
                <div
                  key={`${product.sku}-${index}`}
                  className={`admin-product ${selected ? "selected" : ""}`}
                >
                  {product.imageUrl ? (
                    <img
                      className="admin-image"
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="admin-no-image">Không có hình ảnh</div>
                  )}

                  <div className="admin-product-name">{product.name}</div>

                  <div className="admin-price">
                    {formatMoney(product.latestPrice)}
                  </div>

                  <div className="admin-sku">SKU: {product.sku}</div>

                  <div
                    className={`admin-stock ${
                      stock == null
                        ? "unknown"
                        : Number(stock) <= 0
                          ? "empty"
                          : ""
                    }`}
                  >
                    {stock == null
                      ? "Chưa rõ tồn kho"
                      : Number(stock) > 0
                        ? `Còn ${stock} sản phẩm`
                        : "Hết hàng"}
                  </div>

                  <button
                    className={`admin-btn admin-select-btn ${
                      selected ? "admin-success" : "admin-primary"
                    }`}
                    disabled={loading || !product.sku}
                    onClick={() => selectProduct(product)}
                  >
                    {selected ? "✓ Đã chọn" : "Chọn sản phẩm"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
