import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (name && email && password) {
      const { error } = await signUp({ name, email, password });
      if (error) {
        setError(error.message);
      } else {
        // In a real app with email confirmation, you'd show a message.
        // Here we navigate to home, assuming instant sign-in.
        navigate('/');
      }
    } else {
      setError('Please fill in all fields.');
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gray-50 px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
         <svg className="mx-auto h-12 w-auto text-teal-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L3 5v6.09c0 5.05 3.41 9.76 8.5 11.18l.5.14.5-.14c5.09-1.42 8.5-6.13 8.5-11.18V5l-9-3zm-1 14l-3-3 1.41-1.41L11 13.17l4.59-4.59L17 10l-6 6z"/>
        </svg>
        <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
          Create your HealthGuardian account
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white p-8 shadow-xl rounded-xl border border-gray-200">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <Input id="name" name="name" type="text" label="Full Name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} disabled={loading}/>
              <Input id="email" name="email" type="email" label="Email address" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading}/>
              <Input id="password" name="password" type="password" label="Password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading}/>

              {error && <p className="text-red-500 text-sm">{error}</p>}
              
              <div>
                <Button type="submit" isLoading={loading}>Create Account</Button>
              </div>
            </form>
        </div>
        <p className="mt-10 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold leading-6 text-teal-600 hover:text-teal-500">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};