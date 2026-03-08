// Admin Login Page (Full page, left: image, right: login form)
import Image from 'next/image';
import AdminLoginForm from '../../../components/forms/AdminLoginForm';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left: Full image */}
      <div className="hidden md:flex w-1/2 bg-black relative">
        <Image
          src="/admin-login-bg.jpg"
          alt="SEMILIA Admin Login"
          fill
          className="object-cover object-center opacity-90"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-transparent" />
      </div>
      {/* Right: Login form */}
      <div className="flex flex-1 flex-col justify-center items-center px-6 py-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          <h1 className="text-3xl font-heading font-bold text-center mb-6">Admin Login</h1>
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
