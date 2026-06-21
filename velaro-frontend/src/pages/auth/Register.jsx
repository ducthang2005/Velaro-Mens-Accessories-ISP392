import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RegisterForm from '../../components/auth/RegisterForm';
import { register, verifyRegisterOtp, resendRegisterOtp } from '../../services/authService';
import loginImg from "../../assets/images/login-bg.jpg";

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState('register'); // 'register' | 'verify'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleRegisterSubmit = async (formData) => {
    try {
      await register(formData);
      setEmail(formData.email);
      setStep('verify');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Đăng ký thất bại, vui lòng thử lại.");
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyRegisterOtp(email, otp);
      alert("Xác thực thành công! Vui lòng đăng nhập.");
      navigate('/login');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendRegisterOtp(email);
      alert("Đã gửi lại mã OTP, vui lòng kiểm tra email.");
    } catch (error) {
      console.error(error);
      alert("Gửi lại mã thất bại.");
    } finally {
      setResending(false);
    }
  };
  const handleBackToRegister = () => {
    setOtp('');
    setStep('register');
  };
  return (
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-[#0D0D0D] font-sans text-white">

      {/* LEFT - IMAGE & BRANDING */}
      <section className="relative hidden md:block md:col-span-7 h-full w-full">
        <img
          src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/z7958677349044_db5e346b31ed77ba10224e27f79e77e8.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Luxury background"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

        <div className="absolute bottom-16 left-16 right-16 text-white max-w-md">
          <span className="text-xs tracking-[0.4em] uppercase text-gray-400 font-medium mb-2 block">
            Khởi đầu đặc quyền
          </span>
          <h1 className="text-5xl tracking-wide uppercase font-light leading-tight font-serif mb-6">
            GIA NHẬP <br /> VELARO
          </h1>
          <div className="w-12 h-px bg-white mb-6"></div>
          <p className="text-sm text-gray-400 leading-relaxed font-light">
            Trở thành một phần của cộng đồng tinh hoa. Khám phá những bộ sưu tập giới hạn và tận hưởng đặc quyền dành riêng cho bạn từ hôm nay.
          </p>
        </div>
      </section>

      {/* RIGHT - FORM */}
      <section className="flex flex-col justify-between items-center px-8 py-8 md:col-span-5 bg-[#0D0D0D] relative overflow-y-auto custom-scrollbar">
        <div className="hidden md:block pt-4"></div>

        <div className="w-full max-w-105 my-auto py-4">
          {step === 'register' ? (
            <>
              <div className="mb-6">
                <h2 className="text-4xl font-serif tracking-wide text-white mb-2">
                  Tạo tài khoản
                </h2>
                <p className="text-[15px] text-gray-400 font-light leading-relaxed">
                  Trở thành thành viên để trải nghiệm đặc quyền mua sắm riêng biệt.
                </p>
              </div>

              <RegisterForm onSubmit={handleRegisterSubmit} />

              <p className="text-[15px] text-center mt-6 text-gray-400 font-light">
                Đã có tài khoản?{' '}
                <span
                  onClick={() => navigate('/login')}
                  className="text-white cursor-pointer font-medium hover:underline ml-1"
                >
                  Đăng nhập ngay
                </span>
              </p>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-4xl font-serif tracking-wide text-white mb-2">
                  Xác thực email
                </h2>
                <p className="text-[15px] text-gray-400 font-light leading-relaxed">
                  Velaro đã gửi mã OTP gồm 6 số đến{' '}
                  <span className="text-white">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập mã 6 số"
                  className="w-full text-center tracking-[0.5em] text-lg bg-transparent border border-gray-700 focus:border-white rounded-md px-4 py-3 outline-none transition"
                  required
                />

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-white text-black py-3 rounded-md font-medium tracking-wide hover:bg-gray-200 transition disabled:opacity-50"
                >
                  {loading ? "Đang xác thực..." : "Xác thực"}
                </button>
              </form>

              <p className="text-[15px] text-center mt-6 text-gray-400 font-light">
                Chưa nhận được mã?{' '}
                <span
                  onClick={!resending ? handleResend : undefined}
                  className="text-white cursor-pointer font-medium hover:underline ml-1"
                >
                  {resending ? "Đang gửi..." : "Gửi lại mã"}
                </span>
              </p>
              <p className="text-[15px] text-center mt-3 text-gray-400 font-light">
                Nhập sai email?{' '}
                <span
                  onClick={handleBackToRegister}
                  className="text-white cursor-pointer font-medium hover:underline ml-1"
                >
                  Quay lại
                </span>
              </p>
            </>
          )}
        </div>

        <footer className="w-full max-w-105 flex justify-center gap-6 text-[10px] text-gray-500 font-light pt-6">
          <a href="#" className="hover:text-gray-300 transition">Pháp lý</a>
          <a href="#" className="hover:text-gray-300 transition">Quyền riêng tư</a>
          <a href="#" className="hover:text-gray-300 transition">Toàn cầu</a>
        </footer>
      </section>
    </main>
  );
}