const AuditLog = require('../models/AuditLog');

class AuditService {
    static async logAction(userId, action, tableName, recordId, changes) {
        try {
            await AuditLog.create({
                user_id: userId,
                action,
                table_name: tableName,
                record_id: recordId,
                changes: typeof changes === 'string' ? changes : JSON.stringify(changes)
            });
        } catch (error) {
            console.error('Audit log failed:', error);
        }
    }
}

module.exports = AuditService;
