import Image from "next/image";

const AuthHeader = () => {
  return (
    <header className="bg-[var(--base-color)] px-6 py-3 flex items-center">
      <div className="flex items-center gap-2 lg:ml-8">
        <Image
          src="/assets/images/logo.png"
          alt="Logo"
          width={100}
          height={40}
        />
      </div>
    </header>
  );
};

export default AuthHeader;
