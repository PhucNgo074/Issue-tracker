'use strict';

const issueModel = require('../models/issue');

module.exports = function (app) {
  app
    .route('/api/issues/:project')

    // ===== GET =====
    .get(async function (req, res) {
      const project = req.params.project;
      const query = { ...req.query, project };

      try {
        const issues = await issueModel.find(query).exec();
        const formatted = issues.map((data) => ({
          _id: data._id,
          assigned_to: data.assigned_to,
          status_text: data.status_text,
          issue_title: data.issue_title,
          issue_text: data.issue_text,
          created_by: data.created_by,
          created_on: data.created_on,
          updated_on: data.updated_on,
          open: data.open,
        }));
        return res.json(formatted);
      } catch (err) {
        console.error(err);
        return res.json([]);
      }
    })

    // ===== POST =====
    .post(async function (req, res) {
      const project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } =
        req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      try {
        const issue = new issueModel({
          assigned_to: assigned_to || '',
          status_text: status_text || '',
          issue_title,
          issue_text,
          created_by,
          created_on: new Date(),
          updated_on: new Date(),
          project,
        });

        const data = await issue.save();
        const obj = {
          _id: data._id,
          assigned_to: data.assigned_to,
          status_text: data.status_text,
          issue_title: data.issue_title,
          issue_text: data.issue_text,
          created_by: data.created_by,
          created_on: data.created_on,
          updated_on: data.updated_on,
          open: data.open,
        };
        return res.json(obj);
      } catch (err) {
        console.error(err);
        return res.json({ error: 'could not create issue' });
      }
    })

    // ===== PUT =====
.put(async function (req, res) {
  const project = req.params.project;
  const { _id, ...fields } = req.body;

  // Trường hợp thiếu _id
  if (!_id) {
    return res.json({ error: 'missing _id' });
  }

  // Lọc bỏ các field rỗng hoặc undefined
  const updates = {};
  for (let key in fields) {
    if (fields[key] !== '' && fields[key] !== undefined) {
      updates[key] = fields[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.json({ error: 'no update field(s) sent', _id });
  }

  updates.updated_on = new Date();

  try {
    const result = await issueModel.findOneAndUpdate(
      { _id },
      updates,
      { new: true }
    );

    if (!result) {
      return res.json({ error: 'could not update', _id });
    }

    // ✅ Đây là JSON mà bài test FCC yêu cầu chính xác
    return res.json({ result: 'successfully updated', _id });
  } catch (err) {
    console.error(err);
    return res.json({ error: 'could not update', _id });
  }
    })

    // ===== DELETE =====
    .delete(async function (req, res) {
      const { _id } = req.body;
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      try {
        const deleted = await issueModel.findByIdAndDelete(_id).exec();
        if (!deleted) {
          return res.json({ error: 'could not delete', _id });
        }
        return res.json({ result: 'successfully deleted', _id });
      } catch (err) {
        console.error(err);
        return res.json({ error: 'could not delete', _id });
      }
    });
};
