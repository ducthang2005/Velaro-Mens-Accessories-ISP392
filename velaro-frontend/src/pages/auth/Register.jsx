import { useNavigate } from 'react-router-dom';
import RegisterForm from '../../components/auth/RegisterForm';
import { register } from '../../services/authService';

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
    <main className="w-full min-h-screen flex items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md">

        {/* TITLE */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary">
            Đăng ký
          </h1>
          <p className="text-sm text-on-surface-variant mt-2">
            Tạo tài khoản để trải nghiệm mua sắm
          </p>
        </div>

        <RegisterForm onSubmit={handleRegisterSubmit} />
        
        {/* LOGIN LINK */}
        <p className="text-sm text-center mt-6 text-gray-500">
          Đã có tài khoản?{' '}
          <span
            onClick={() => navigate('/login')}
            className="text-black cursor-pointer font-semibold hover:underline"
          >
            Đăng nhập
          </span>
        </p>

      </div>
    </main>
  )
}