class SocketEvents {
  SocketEvents._();

  static const matchingStarted = 'matching:started';
  static const matchingFailed = 'matching:failed';
  static const driverAssigned = 'driver:assigned';
  static const offerNew = 'offer:new';
  static const offerExpired = 'offer:expired';
  static const offerWithdrawn = 'offer:withdrawn';
  static const gpsUpdate = 'gps:update';
  static const driverLocation = 'driver:location';
  static const driverStatus = 'driver:status';
  static const matchBroadcast = 'match:broadcast';
  static const tripStatusUpdate = 'tripStatusUpdate';
  static const scheduledActivated = 'scheduled:activated';
  static const scheduledReminder = 'scheduled:reminder';
  static const tripActivated = 'trip:activated';
  static const emergencyNotify = 'emergency:notify';
}
