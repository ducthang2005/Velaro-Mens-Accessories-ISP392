import { useNavigate } from 'react-router-dom';
import RegisterForm from '../../components/auth/RegisterForm';
import { register } from '../../services/authService';
import loginImg from "../../assets/images/login-bg.jpg";

export default function Register() {
  const navigate = useNavigate();

  const handleRegisterSubmit = async (formData) => {
    try {
      await register(formData);
      alert("Đăng ký thành công!");
      navigate('/login');
    } catch (error) {
      console.error(error);
      alert("Đăng ký thất bại. Email hoặc Số điện thoại có thể đã tồn tại.");
    }
  };

  return (
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-[#0D0D0D] font-sans text-white">

      {/* LEFT - IMAGE & BRANDING (Chiếm 7 cột - Rộng rãi) */}
      <section className="relative hidden md:block md:col-span-7 h-full w-full">
        <img
          src={loginImg}
          className="absolute inset-0 w-full h-full object-cover"
          alt="Luxury background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="absolute bottom-16 left-16 right-16 text-white max-w-md">
          <span className="text-xs tracking-[0.4em] uppercase text-gray-400 font-medium mb-2 block">
            Khởi đầu đặc quyền
          </span>
          <h1 className="text-5xl tracking-wide uppercase font-light leading-tight font-serif mb-6">
            GIA NHẬP <br/> VELARO
          </h1>
          <div className="w-12 h-[1px] bg-white mb-6"></div>
          <p className="text-sm text-gray-400 leading-relaxed font-light">
            Trở thành một phần của cộng đồng tinh hoa. Khám phá những bộ sưu tập giới hạn và tận hưởng đặc quyền dành riêng cho bạn từ hôm nay.
          </p>
        </div>
      </section>

      {/* RIGHT - REGISTER FORM (Chiếm 5 cột - Hẹp thanh thoát) */}
      <section className="flex flex-col justify-between items-center px-8 py-8 md:col-span-5 bg-[#0D0D0D] relative overflow-y-auto custom-scrollbar">
        {/* Spacer top */}
        <div className="hidden md:block pt-4"></div>

        <div className="w-full max-w-[420px] my-auto py-4">
          <div className="mb-6">
            <h2 className="text-4xl font-serif tracking-wide text-white mb-2">
              Tạo tài khoản
            </h2>
            <p className="text-[15px] text-gray-400 font-light leading-relaxed">
              Trở thành thành viên để trải nghiệm đặc quyền mua sắm riêng biệt.
            </p>
          </div>

          <RegisterForm onSubmit={handleRegisterSubmit} />

          {/* LOGIN LINK */}
          <p className="text-[15px] text-center mt-6 text-gray-400 font-light">
            Đã có tài khoản?{' '}
            <span
              onClick={() => navigate('/login')}
              className="text-white cursor-pointer font-medium hover:underline ml-1"
            >
              Đăng nhập ngay
            </span>
          </p>
        </div>

        {/* FOOTER */}
        <footer className="w-full max-w-[420px] flex justify-center gap-6 text-[10px] text-gray-500 font-light pt-6">
          <a href="#" className="hover:text-gray-300 transition">Pháp lý</a>
          <a href="#" className="hover:text-gray-300 transition">Quyền riêng tư</a>
          <a href="#" className="hover:text-gray-300 transition">Toàn cầu</a>
        </footer>
      </section>
    </main>
  );
}