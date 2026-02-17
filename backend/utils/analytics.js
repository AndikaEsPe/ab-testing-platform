import Event from '../models/Event.js';
import mongoose from 'mongoose';

// Conversion rate as percentage string (2 decimals)
export const calculateConversionRate = (conversions, visitors) => {
  if (visitors === 0) return '0.00';
  return ((conversions / visitors) * 100).toFixed(2);
};

// Click-through rate as percentage string
export const calculateCTR = (clicks, pageviews) => {
  if (pageviews === 0) return '0.00';
  return ((clicks / pageviews) * 100).toFixed(2);
};

// Bounce rate (sessions with only 1 event)
export const calculateBounceRate = async (testId, variantId) => {
  const sessions = await Event.distinct('sessionId', { testId, variantId });
  let bounces = 0;
  for (const sid of sessions) {
    const count = await Event.countDocuments({ testId, variantId, sessionId: sid });
    if (count === 1) bounces++;
  }
  return sessions.length > 0 ? parseFloat(((bounces / sessions.length) * 100).toFixed(2)) : 0;
};

// Average session duration stats
export const getAverageSessionDuration = async (testId, variantId) => {
  const result = await Event.aggregate([
    {
      $match: {
        testId: new mongoose.Types.ObjectId(testId),
        variantId: new mongoose.Types.ObjectId(variantId),
        eventType: 'session_end',
        timeSpent: { $exists: true, $gt: 0 },
      },
    },
    {
      $group: {
        _id: null,
        avgDuration: { $avg: '$timeSpent' },
        minDuration: { $min: '$timeSpent' },
        maxDuration: { $max: '$timeSpent' },
      },
    },
  ]);
  return result[0] || { avgDuration: 0, minDuration: 0, maxDuration: 0 };
};

// Events grouped by time interval
export const getEventTimeline = async (testId, interval = 'hour') => {
  const fmt = interval === 'day' ? '%Y-%m-%d' : '%Y-%m-%d %H:00';
  return Event.aggregate([
    { $match: { testId: new mongoose.Types.ObjectId(testId) } },
    {
      $group: {
        _id: {
          time: { $dateToString: { format: fmt, date: '$timestamp' } },
          variantId: '$variantId',
          eventType: '$eventType',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.time': 1 } },
  ]);
};

// Top clicked element IDs
export const getTopClickedElements = async (testId, variantId, limit = 10) => {
  return Event.aggregate([
    {
      $match: {
        testId: new mongoose.Types.ObjectId(testId),
        variantId: new mongoose.Types.ObjectId(variantId),
        eventType: 'click',
        elementId: { $exists: true, $ne: null },
      },
    },
    { $group: { _id: { elementId: '$elementId', elementText: '$elementText' }, clicks: { $sum: 1 } } },
    { $sort: { clicks: -1 } },
    { $limit: limit },
  ]);
};

// Chi-square statistical significance between two variants
export const calculateStatisticalSignificance = (a, b) => {
  const totalConv = a.conversions + b.conversions;
  const totalVis = a.uniqueVisitors + b.uniqueVisitors;
  if (totalVis === 0 || totalConv === 0) return { significant: false, pValue: 1, chiSquare: '0' };

  const expA = (totalConv * a.uniqueVisitors) / totalVis;
  const expB = (totalConv * b.uniqueVisitors) / totalVis;
  if (expA === 0 || expB === 0) return { significant: false, pValue: 1, chiSquare: '0' };

  const chi = Math.pow(a.conversions - expA, 2) / expA + Math.pow(b.conversions - expB, 2) / expB;
  return {
    significant: chi > 3.841,
    chiSquare: chi.toFixed(4),
    pValue: chi > 3.841 ? 0.05 : 0.1,
  };
};