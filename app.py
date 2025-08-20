from flask import Flask, request, jsonify, render_template
from flask_restful import Api, Resource
from flask_sqlalchemy import SQLAlchemy
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)
api = Api(app)

class Workout(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user = db.Column(db.String(100))
    type = db.Column(db.String(100))
    duration = db.Column(db.String(100))

with app.app_context():
    db.create_all()

class WorkoutResource(Resource):
    def get(self, id=None):
        if id:
            item = Workout.query.get(id)
            if not item:
                return {"message": "Workout not found"}, 404
            return {col.name: getattr(item, col.name) for col in item.__table__.columns}
        items = Workout.query.all()
        return [{col.name: getattr(i, col.name) for col in i.__table__.columns} for i in items]

    def post(self):
        data = request.get_json()
        item = Workout(**data)
        db.session.add(item)
        db.session.commit()
        return {"message": "Workout created"}, 201

    def put(self, id):
        item = Workout.query.get(id)
        if not item:
            return {"message": "Workout not found"}, 404
        data = request.get_json()
        for k,v in data.items():
            setattr(item, k, v)
        db.session.commit()
        return {"message": "Workout updated"}

    def delete(self, id):
        item = Workout.query.get(id)
        if not item:
            return {"message": "Workout not found"}, 404
        db.session.delete(item)
        db.session.commit()
        return {"message": "Workout deleted"}

api.add_resource(WorkoutResource, '/api/workouts', '/api/workouts/<int:id>')

@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True)
