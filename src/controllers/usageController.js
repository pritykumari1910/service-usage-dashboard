const {
  getUsageRecords,
  getNormalizedServices,
  getUsageSummary,
} = require('../services/usageService');

function getUsage(req, res, next) {
  try {
    const result = getUsageRecords(req.query.service);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

function getServices(req, res, next) {
  try {
    res.status(200).json(getNormalizedServices());
  } catch (error) {
    next(error);
  }
}

function getSummary(req, res, next) {
  try {
    const result = getUsageSummary(req.query.service);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { getUsage, getServices, getSummary };
