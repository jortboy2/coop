import { Routes, Route, useParams } from "react-router-dom";
import Admin from "./Admin";
import { useEffect, useRef, useState } from "react";
import "./App.css";
const formatMoney = (value) =>
  new Intl.NumberFormat("vi-VN").format(value) + " đ";

function Home() {
  const API_URL = "https://vannghimomo.onrender.com";

  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);
  const [sku, setSku] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPrice, setLoadingPrice] = useState(true);
  const [error, setError] = useState("");

  const processing = useRef(false);
  const [payLink, setPayLink] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const linkInput = useRef(null);

  const copyLink = async () => {
    if (!payLink) return;
    try {
      await navigator.clipboard.writeText(payLink);
      setCopyStatus("✓ Đã sao chép link");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setCopyStatus("Hãy nhấn Ctrl+C hoặc giữ đường dẫn và chọn Sao chép.");
    }
  };

  const amount = price * quantity;

  const formatMoney = (value) => {
    return new Intl.NumberFormat("vi-VN").format(value) + " đ";
  };

  // Tự động lấy giá
  useEffect(() => {
    const controller = new AbortController();

    const getPrice = async () => {
      try {
        setLoadingPrice(true);

        const response = await fetch(`${API_URL}/coop-price`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Lỗi lấy giá");
        }

        const productPrice = Number(data.price);

        if (
          !Number.isSafeInteger(productPrice) ||
          productPrice <= 0 ||
          !data.sku
        ) {
          throw new Error("Thông tin sản phẩm không hợp lệ");
        }

        setPrice(productPrice);
        setSku(String(data.sku));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPrice(false);
        }
      }
    };

    getPrice();

    return () => controller.abort();
  }, []);

  // Thay đổi số lượng
  const changeQuantity = (value) => {
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      return;
    }

    if (value === quantity) return;
    setPayLink("");
    setCopyStatus("");
    setQuantity(value);
    setError("");
  };

  // Tạo thanh toán
  const handlePayment = async () => {
    if (payLink || processing.current || loading || loadingPrice || !price || !sku) {
      return;
    }

    processing.current = true;

    setLoading(true);
    setError("");

    try {
      const storageKey = `coop-${sku}-${quantity}-${amount}`;

      let requestId = sessionStorage.getItem(storageKey);

      if (!requestId) {
        requestId = crypto.randomUUID();

        sessionStorage.setItem(storageKey, requestId);
      }

      console.log("Request ID:", requestId);

      const response = await fetch(`${API_URL}/coop-create`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          quantity,

          requestId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tạo thanh toán");
      }

      if (Number(data.amount) !== amount) {
        throw new Error("Số tiền không khớp");
      }

      if (String(data.sku) !== sku) {
        throw new Error("SKU không khớp");
      }

      if (Number(data.quantity) !== quantity) {
        throw new Error("Số lượng không khớp");
      }

      if (typeof data.payId !== "string" || !/^[a-f0-9]{24}$/.test(data.payId)) {
        throw new Error("Thiếu hoặc sai payId. Kiểm tra đơn trước khi thử lại.");
      }
      setPayLink("https://jortboy2.github.io/coop/#/pay/" + data.payId);
      setCopyStatus("");
      sessionStorage.removeItem(storageKey);
    } catch (err) {
      console.error(err.message);
      setError(err.message);
    } finally {
      processing.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="payment-card">
        <div className="header">
          <h1>Thanh toán</h1>
          <p>Nhập số lượng cần thanh toán</p>
        </div>

        <div className="amount-box">
          <span>Số tiền thanh toán</span>

          <h2>{loadingPrice ? "Đang lấy giá..." : formatMoney(amount)}</h2>
        </div>

        <div className="quantity-section">
          <span>Số lượng</span>

          <div className="quantity-control">
            <button
              onClick={() => changeQuantity(quantity - 1)}
              disabled={quantity <= 1 || loading}
            >
              −
            </button>

            <input
              type="number"
              min="1"
              max="100"
              value={quantity}
              disabled={loading}
              onFocus={(e) => e.target.select()}
              onChange={(e) => changeQuantity(Number(e.target.value))}
            />

            <button
              onClick={() => changeQuantity(quantity + 1)}
              disabled={quantity >= 100 || loading}
            >
              +
            </button>
          </div>
        </div>

        <div className="divider"></div>

        <div className="info-row">
          <span>Đơn giá</span>
          <strong>{formatMoney(price)}</strong>
        </div>

        <div className="info-row">
          <span>Số lượng</span>
          <strong>× {quantity}</strong>
        </div>

        <div className="info-row total">
          <span>Tổng tiền</span>
          <strong>{formatMoney(amount)}</strong>
        </div>

        {error && <div className="error">{error}</div>}

        {payLink ? (
          <div style={{ marginTop: 16 }}>
            <input
              ref={linkInput}
              aria-label="Link thanh toán"
              readOnly
              value={payLink}
              onFocus={(e) => e.target.select()}
              style={{ width: "100%", boxSizing: "border-box", border: "1px solid #ddd",
                borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 15 }}
            />
            <button type="button" className="payment-btn" onClick={copyLink}>
              Sao chép link
            </button>
            <p role="status">{copyStatus}</p>
            <button type="button" onClick={() => { setPayLink(""); setCopyStatus(""); }}
              style={{ border: 0, background: "transparent", color: "#ae2070", cursor: "pointer", padding: 10 }}>
              Chuẩn bị đơn mới
            </button>
          </div>
        ) : (
          <button className="payment-btn" type="button" onClick={handlePayment}
            disabled={loading || loadingPrice || price <= 0}>
            {loading ? "Đang tạo link..." : loadingPrice ? "Đang lấy giá..." : "Tạo link thanh toán"}
          </button>
        )}
      </div>
    </div>
  );
}

// ========================================
// TRANG /pay/:id: CHỈ 1 NÚT MỞ MOMO
// ========================================
function Pay() {
  const { id } = useParams();
  const API_URL = "https://vannghimomo.onrender.com";

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const openMomo = () => {
    if (!data?.deeplink) {
      setError("Không tìm thấy deeplink MoMo");
      return;
    }

    window.location.href = data.deeplink;
  };
  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/coop-pay/${id}`, {
        cache: "no-store",
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Không tải được đơn");
      }

      if (!json.deeplink) {
        throw new Error("Không tìm thấy deeplink MoMo");
      }

      const url = new URL(json.deeplink);

      if (
        !(
          (url.protocol === "momo:" && url.hostname === "app") ||
          (url.origin === "https://applinks.momo.vn" &&
            url.pathname === "/payment/v2")
        ) ||
        url.username ||
        url.password
      ) {
        throw new Error("Deeplink MoMo không hợp lệ");
      }
      setData(json);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);
  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [id]);
  return (
    <div className="App">
      <div className="payment-card" style={{ textAlign: "center" }}>
        <div className="header">
          <h1>Thanh toán MoMo</h1>
        </div>

        {error && <div className="error">{error}</div>}

        {!data && !error && <p>Đang tải...</p>}

        {data && (
          <>
            <div className="amount-box">
              <span>Số tiền thanh toán</span>
              <h2>{formatMoney(data.amount)}</h2>
            </div>

            <button
              className="payment-btn"
              onClick={openMomo}
              disabled={!data?.deeplink}
            >
              Thanh toán bằng MoMo
            </button>
          </>
        )}
      </div>
    </div>
  );
}
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pay/:id" element={<Pay />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}

export default App;
