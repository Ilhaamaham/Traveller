"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { redirect, usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

interface NavItem {
  label: string;
  href: string;
}

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Use useSession hook instead of manual session fetching
  const { data: session, status } = useSession();
  useEffect(() => {
    if (session?.user?.role === "guide") {
      router.push(`/guide/${session.user.id}`);
    }
  }, [session, router]);

  // Base navigation items (always shown)
  const baseNavItems: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Reviews", href: "/reviews" },
    { label: "Guides", href: "/guides" },
  ];

  // Authentication-dependent navigation items
  const authNavItems: NavItem[] = session
    ? [
        { label: "Details", href: "/details" },
        { label: "My Rides", href: `/myRides/${session?.user.id}` },
      ]
    : [
        { label: "Signup", href: "/auth/signup" },
        { label: "Login", href: "/auth/login" },
      ];

  // Combine all navigation items
  const navItems: NavItem[] = [...baseNavItems, ...authNavItems];

  // Check if current page is auth page
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/auth/login" ||
    pathname === "/auth/signup" ||
    pathname === "/admin/dashboard" ||
    pathname === "/about";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileDropdownOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await signOut({ redirect: true, callbackUrl: "/" });
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const isGuidePage = pathname?.startsWith("/guide/");
  if (isGuidePage) return null;

  // Show loading state while session is being fetched
  if (status === "loading") {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/20">
                  <div className="w-4 h-4 bg-white rounded-full opacity-80"></div>
                </div>
                <span className="text-white text-xl font-semibold">
                  Traveller
                </span>
              </Link>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                {baseNavItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="text-white hover:text-white transition-colors font-sans font-bold duration-200 px-3 py-2 rounded-md text-md hover:bg-white/10"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="animate-pulse bg-white/20 h-8 w-16 rounded-md"></div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Determine navbar background based on auth page and scroll state
  const getNavbarBackground = () => {
    if (isAuthPage) {
      return isScrolled
        ? "bg-black backdrop-blur-lg border-b border-white/10"
        : "bg-black backdrop-blur-md";
    }
    return isScrolled
      ? "bg-white/20 backdrop-blur-lg border-b border-white/20"
      : "bg-white/10 backdrop-blur-md";
  };

  // Determine mobile menu background
  const getMobileMenuBackground = () => {
    return isAuthPage
      ? "bg-black/20 backdrop-blur-lg border-t border-white/10"
      : "bg-white/10 backdrop-blur-lg border-t border-white/20";
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${getNavbarBackground()}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isAuthPage ? "bg-black/30" : "bg-white/20"
                  }`}
                >
                  <div className="w-4 h-4 bg-white rounded-full opacity-80"></div>
                </div>
                <span className="text-white text-xl font-semibold">
                  Traveller
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block ">
              <div className="ml-10 flex items-baseline space-x-8">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`text-white hover:text-white transition-colors font-sans font-bold duration-200 px-3 py-2 rounded-md text-md  ${
                      isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}

                {/* Profile Dropdown for logged-in users */}
                {session && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() =>
                        setIsProfileDropdownOpen(!isProfileDropdownOpen)
                      }
                      className={`flex items-center space-x-2 text-white hover:text-white transition-colors font-sans font-bold duration-200 px-3 py-2 rounded-md text-md ${
                        isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        {session.user?.image ? (
                          <Image
                            src={session.user.image}
                            height={32}
                            width={32}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-white/20 flex items-center justify-center">
                            <span className="text-sm font-semibold">
                              {session.user?.name?.charAt(0).toUpperCase() ||
                                "U"}
                            </span>
                          </div>
                        )}
                      </div>
                      <svg
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isProfileDropdownOpen ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {/* Dropdown Menu */}
                    {isProfileDropdownOpen && (
                      <div
                        className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg ${
                          isAuthPage
                            ? "bg-black/90 backdrop-blur-lg border border-white/10"
                            : "bg-black/90 backdrop-blur-lg border border-white/10"
                        } ring-1 ring-black ring-opacity-5 z-50`}
                      >
                        <div className="py-1">
                          <div className="px-4 py-2 border-b border-white/10">
                            <p className="text-sm font-medium text-white">
                              {session.user?.name || "User"}
                            </p>
                            <p className="text-xs text-white/70">
                              {session.user?.email}
                            </p>
                          </div>

                          <Link
                            href="/profile"
                            className={`block px-4 py-2 text-sm text-white hover:text-white transition-colors duration-200 ${
                              isAuthPage
                                ? "hover:bg-black/20"
                                : "hover:bg-white/10"
                            }`}
                            onClick={() => setIsProfileDropdownOpen(false)}
                          >
                            <div className="flex items-center space-x-2">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                              <span>Profile</span>
                            </div>
                          </Link>

                          <Link
                            href="/settings"
                            className={`block px-4 py-2 text-sm text-white hover:text-white transition-colors duration-200 ${
                              isAuthPage
                                ? "hover:bg-black/20"
                                : "hover:bg-white/10"
                            }`}
                            onClick={() => setIsProfileDropdownOpen(false)}
                          >
                            <div className="flex items-center space-x-2">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              <span>Settings</span>
                            </div>
                          </Link>

                          <button
                            onClick={handleSignOut}
                            className={`w-full text-left px-4 py-2 text-sm text-white hover:text-white transition-colors duration-200 ${
                              isAuthPage
                                ? "hover:bg-black/20"
                                : "hover:bg-white/10"
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                />
                              </svg>
                              <span>Sign Out</span>
                            </div>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`inline-flex items-center justify-center p-2 rounded-md text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white ${
                  isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                }`}
              >
                <span className="sr-only">Open main menu</span>
                {!isMobileMenuOpen ? (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                ) : (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div
              className={`px-2 pt-2 pb-3 space-y-1 ${getMobileMenuBackground()}`}
            >
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-white hover:text-white block px-3 py-2 font-sans font-semibold rounded-md transition-colors duration-200 ${
                    isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

              {/* Mobile Profile Section for logged-in users */}
              {session && (
                <div className="border-t border-white/10 pt-3 mt-3">
                  <div className="flex items-center px-3 py-2 mb-2">
                    <div className="w-8 h-8 rounded-full overflow-hidden mr-3">
                      {session.user?.image ? (
                        <img
                          src={session.user.image}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-white/20 flex items-center justify-center">
                          <span className="text-sm font-semibold text-white">
                            {session.user?.name?.charAt(0).toUpperCase() || "U"}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {session.user?.name || "User"}
                      </p>
                      <p className="text-xs text-white/70">
                        {session.user?.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    className={`text-white hover:text-white flex items-center space-x-2 px-3 py-2 font-sans font-semibold rounded-md transition-colors duration-200 ${
                      isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span>Profile</span>
                  </Link>

                  <Link
                    href="/settings"
                    className={`text-white hover:text-white flex items-center space-x-2 px-3 py-2 font-sans font-semibold rounded-md transition-colors duration-200 ${
                      isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>Settings</span>
                  </Link>

                  <button
                    onClick={handleSignOut}
                    className={`w-full text-left text-white hover:text-white flex items-center space-x-2 px-3 py-2 font-sans font-semibold rounded-md transition-colors duration-200 ${
                      isAuthPage ? "hover:bg-black/20" : "hover:bg-white/10"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
