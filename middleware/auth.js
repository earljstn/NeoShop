function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please log in first." });
  }

  next();
}

function requireCustomer(req, res, next) {
  if (!req.session.user || req.session.user.role !== "user") {
    return res.status(403).json({ message: "Customer access only." });
  }

  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).json({ message: "Administrator access only." });
  }

  next();
}

module.exports = { requireLogin, requireCustomer, requireAdmin };
