import { enforceHobbyShield } from '../src/hobby-shield.js';

export default async function handler(req, res) {
  // O enforceHobbyShield captura e isola o atacante automaticamente
  enforceHobbyShield(req, res);
  
  if (!res.writableEnded) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return res.status(403).json({
      shield: 'MILITARY_GRADE_DEVSECOPS_ACTIVE',
      status: 403,
      error: 'ACCESS_DENIED'
    });
  }
}
