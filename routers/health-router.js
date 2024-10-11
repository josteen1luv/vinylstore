const HealthRouter = require('express').Router;
const HealthController = require('../controllers/health-controller');
const router = new HealthRouter();

router.get('/', HealthController.health);

module.exports = router;
