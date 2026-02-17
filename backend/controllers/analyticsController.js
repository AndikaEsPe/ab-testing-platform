import Event from '../models/Event.js';
import Test from '../models/Test.js';
import mongoose from 'mongoose';
import {
  calculateConversionRate,
  calculateCTR,
  calculateBounceRate,
  getAverageSessionDuration,
  calculateStatisticalSignificance,
} from '../utils/analytics.js';

// Helper
async function calculateVariantStats(testId, variantId) {
  const [pageviews, uniqueSessions, clicks, conversions, sessionDuration] = await Promise.all([
    Event.countDocuments({ testId, variantId, eventType: 'pageview' }),
    Event.distinct('sessionId', { testId, variantId }),
    Event.countDocuments({ testId, variantId, eventType: 'click' }),
    Event.countDocuments({ testId, variantId, eventType: 'conversion' }),
    getAverageSessionDuration(testId, variantId),
  ]);

  const uniqueVisitors = uniqueSessions.length;
  const conversionRate = parseFloat(calculateConversionRate(conversions, uniqueVisitors));
  const clickThroughRate = parseFloat(calculateCTR(clicks, pageviews));

  let bounceRate = 0;
  try { bounceRate = await calculateBounceRate(testId, variantId); } catch { /* non-critical */ }

  return {
    pageviews,
    uniqueVisitors,
    clicks,
    conversions,
    conversionRate,
    clickThroughRate,
    bounceRate,
    avgTimeSpent: sessionDuration.avgDuration || 0,
  };
}

// Endpoints
export const getTestAnalytics = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.testId);
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });

    const variantAnalytics = await Promise.all(
      test.variants.map(async (v) => ({
        variantId: v._id,
        variantName: v.name,
        ...(await calculateVariantStats(req.params.testId, v._id)),
      }))
    );

    let significance = null;
    if (variantAnalytics.length === 2) {
      significance = calculateStatisticalSignificance(variantAnalytics[0], variantAnalytics[1]);
    }

    res.json({ success: true, data: { test, variants: variantAnalytics, significance } });
  } catch (error) {
    next(error);
  }
};

export const getSummaryStats = async (req, res, next) => {
  try {
    const { testId } = req.params;
    const [totalEvents, uniqueSessions, conversions] = await Promise.all([
      Event.countDocuments({ testId }),
      Event.distinct('sessionId', { testId }),
      Event.countDocuments({ testId, eventType: 'conversion' }),
    ]);
    res.json({
      success: true,
      data: {
        totalEvents,
        uniqueVisitors: uniqueSessions.length,
        totalConversions: conversions,
        conversionRate: calculateConversionRate(conversions, uniqueSessions.length),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTimeline = async (req, res, next) => {
  try {
    const { testId } = req.params;
    const { interval = 'hour' } = req.query;
    const fmt = interval === 'day'
      ? { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }
      : { $dateToString: { format: '%Y-%m-%d %H:00', date: '$timestamp' } };

    const data = await Event.aggregate([
      { $match: { testId: new mongoose.Types.ObjectId(testId), eventType: 'pageview' } },
      { $group: { _id: { time: fmt, variantId: '$variantId' }, count: { $sum: 1 } } },
      { $sort: { '_id.time': 1 } },
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getVariantAnalytics = async (req, res, next) => {
  try {
    const stats = await calculateVariantStats(req.params.testId, req.params.variantId);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};