export default function Footer() {
  return (
    <footer className="bg-black/5 backdrop-blur-sm border-t border-white/20 text-center py-6 text-sm text-blue-100 font-medium">
      &copy; {new Date().getFullYear()} SkyVibe Advanced Weather App. All rights reserved.
    </footer>
  );
}