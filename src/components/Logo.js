import Image from 'next/image';

const Logo = () => {
  return (
    <div className="flex items-center space-x-2 group cursor-pointer">
      
      {/* Optional Logo Image */}
      {/* <div className="relative w-8 h-8">
        <Image
          src="/images/logo.svg"
          alt="Furniture Bazaar Logo"
          width={32}
          height={32}
          priority
        />
      </div> */}

      {/* Text Logo */}
      <div className="relative text-[18px] tracking-wide font-bold text-white transition-all duration-300">

        {/* TEXT */}
        <span
          className="
            bg-clip-text text-transparent 
            bg-gradient-to-r from-white to-white
            group-hover:from-yellow-400 group-hover:via-yellow-300 group-hover:to-yellow-500
            transition-all duration-500
            group-hover:drop-shadow-[0_0_10px_rgba(255,215,0,0.9)]
          "
        >
          FURNITUREBAZAAR
        </span>

        {/* UNDERLINE */}
        <span
          className="
            absolute left-0 -bottom-1 h-[2px] w-0 
            bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500
            transition-all duration-500
            group-hover:w-full
          "
        ></span>

      </div>

    </div>
  );
};

export default Logo;