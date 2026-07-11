export default function Footer() {
  return (
    <footer className="bg-secondary text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white text-lg">🍕</span>
              </div>
              <span className="text-lg font-extrabold text-white">
                Food<span className="text-primary">Dash</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              Order delicious food from the best restaurants near you.
              Fast delivery, great prices, amazing taste.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-primary transition-colors">Home</a></li>
              <li><a href="/orders" className="hover:text-primary transition-colors">Order History</a></li>
              <li><a href="/cart" className="hover:text-primary transition-colors">Cart</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li>📧 support@fooddash.com</li>
              <li>📞 +91 98765 43210</li>
              <li>📍 Bangalore, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} FoodDash – DBMS Project. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
