const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
const { expect } = require('chai');
const Issue = require('../models/issue');
const { ObjectId } = require('mongodb');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  let testId1;
  let testId2;
  
  suite('Test POST', () =>{
    
    test('Test POST with every field filled in', done => {
      chai
      .request(server)
      .post('/api/issues/apitest')
      .send({
        assigned_to: 'Soham',
        status_text: 'Not yet completed',
        issue_title: 'to be deleted',
        issue_text: 'Auth error',
        created_by: 'John',
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'to be deleted');
        assert.equal(res.body.assigned_to, 'Soham');
        assert.equal(res.body.created_by, 'John');
        assert.equal(res.body.issue_text, 'Auth error');
        assert.equal(res.body.status_text, 'Not yet completed');
        assert.equal(res.body.open, true);
        testId1 = res.body._id;
        done();
      })
    })

    test('Test POST with only required fields', done => {
      chai
      .request(server)
      .post('/api/issues/apitest')
      .send({
        issue_title: 'to be deleted',
        issue_text: 'Auth error',
        created_by: 'John',
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'to be deleted');
        assert.equal(res.body.created_by, 'John');
        assert.equal(res.body.issue_text, 'Auth error');
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        testId2 = res.body._id;
        done();
      })
    })

    test('Test POST with missing required fields', done => {
      chai
      .request(server)
      .post('/api/issues/apitest')
      .send({
        issue_title: 'Text',
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      })
    })
  })

  suite('Test GET', () =>{
    
    test('Test GET to obtain an array of all issues for specific project', done => {
      chai
      .request(server)
      .get('/api/issues/apitest')
      .query({})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 2);
        done();
      })
    })

    test('Test GET to apply one filter', done => {
      chai
      .request(server)
      .get('/api/issues/apitest')
      .query({created_by: 'John'})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.created_by, 'John');
        });
        done();
      })
    })

    test('Test GET to apply multiple filters', done => {
      chai
      .request(server)
      .get('/api/issues/apitest')
      .query({created_by: 'John', open: true})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.created_by, 'John');
          assert.equal(issue.open, true);
        });
        done();
      })
    })
  })

  suite('Test PUT', () =>{
    
    test('Test PUT to update one field', done => {
      chai
      .request(server)
      .put('/api/issues/apitest')
      .send({_id: testId1, created_by: 'Sam'})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId1);
        done();
      })
    })

    test('Test PUT to update multiple fields', done => {
      chai
      .request(server)
      .put('/api/issues/apitest')
      .send({_id: testId1, created_by: 'Sam', issue_text: 'Sir'})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId1);
        done();
      })
    })

    test('Test PUT to update issue with missing id', done => {
      chai
      .request(server)
      .put('/api/issues/apitest')
      .send({})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      })
    })

    test('Test PUT to update issue with no fields to update', done => {
      chai
      .request(server)
      .put('/api/issues/apitest')
      .send({_id: testId1})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'no update field(s) sent');
        done();
      })
    })

    test('Test PUT to update issue with invalid id', done => {
      chai
      .request(server)
      .put('/api/issues/apitest')
      .send({_id: '60f1bee4521da62c5ccd7641', issue_text:'sam'})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not update');
        done();
      })
    })
  })

  suite('Test Delete', () =>{
    
    test('Test DELETE to delete an issue', done => {
      chai
      .request(server)
      .delete('/api/issues/apitest')
      .send({_id: testId2})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully deleted');
        assert.equal(res.body._id, testId2);
        done();
      })
    })

    test('Test DELETE with invalid id', done => {
      chai
      .request(server)
      .delete('/api/issues/apitest')
      .send({_id: '60f1bee4521da62c5ccd7641'})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not delete');
        done();
      })
    })

    test('Test DELETE with missing id', done => {
      chai
      .request(server)
      .delete('/api/issues/apitest')
      .send({})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      })
    })
  })
});
