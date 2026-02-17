import Event from '../models/Event.js';
import Test from '../models/Test.js';


// Verifies the test exists and is running before recording events.
// Returns the test if valid, or sends error response and returns null.
const verifyTestRunning = async (testId, res) => {
  if (!testId) {
    res.status(400).json({ success: false, message: 'testId is required' });
    return null;
  }
  try {
    const test = await Test.findById(testId).select('status').lean();
    if (!test) {
      res.status(404).json({ success: false, message: 'Test not found' });
      return null;
    }
    if (test.status !== 'running') {
      res.status(403).json({
        success: false,
        message: `Test is "${test.status}" — events only recorded for running tests`,
      });
      return null;
    }
    return test;
  } catch {
    res.status(400).json({ success: false, message: 'Invalid testId' });
    return null;
  }
};

export const trackEvent = async (req, res, next) => {
  try {
    if (!(await verifyTestRunning(req.body.testId, res))) return;
    const event = await Event.create(req.body);
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const trackPageview = async (req, res, next) => {
  try {
    const { testId, variantId, sessionId, url, referrer, userAgent } = req.body;
    if (!(await verifyTestRunning(testId, res))) return;
    const event = await Event.create({
      testId, variantId, sessionId, eventType: 'pageview', url, referrer, userAgent,
    });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const trackClick = async (req, res, next) => {
  try {
    const { testId, variantId, sessionId, elementId, elementClass, elementText, xPosition, yPosition, url } = req.body;
    if (!(await verifyTestRunning(testId, res))) return;
    const event = await Event.create({
      testId, variantId, sessionId, eventType: 'click',
      elementId, elementClass, elementText, xPosition, yPosition, url,
    });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const trackConversion = async (req, res, next) => {
  try {
    const { testId, variantId, sessionId, eventName, conversionValue, properties } = req.body;
    if (!(await verifyTestRunning(testId, res))) return;
    const event = await Event.create({
      testId, variantId, sessionId, eventType: 'conversion',
      eventName: eventName || 'conversion', conversionValue, properties,
    });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const trackSessionEnd = async (req, res, next) => {
  try {
    const { testId, variantId, sessionId, timeSpent } = req.body;
    // Session-end allowed even for non-running tests (fires on unload, test may have been paused)
    if (!testId) return res.status(400).json({ success: false, message: 'testId is required' });
    const event = await Event.create({ testId, variantId, sessionId, eventType: 'session_end', timeSpent });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// Delete all events for a test (demo reset)
export const deleteEventsByTest = async (req, res, next) => {
  try {
    const result = await Event.deleteMany({ testId: req.params.testId });
    res.json({ success: true, message: `Deleted ${result.deletedCount} events`, deletedCount: result.deletedCount });
  } catch (error) {
    next(error);
  }
};