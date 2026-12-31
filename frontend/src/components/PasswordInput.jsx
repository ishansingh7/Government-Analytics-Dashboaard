import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({ className, ...props }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const action = visible ? 'Hide password' : 'Show password';

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-12 [&::-ms-reveal]:hidden`}
      />
      <button
        type="button"
        aria-label={action}
        title={action}
        className="absolute inset-y-0 right-0 z-20 flex w-11 cursor-pointer items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-primary"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setVisible((current) => !current)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
