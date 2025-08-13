import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { TrendingUp, Award, Target, Users } from 'lucide-react';

const PerformancePage = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Performance Management</h1>
          <p className="text-muted-foreground">Track and evaluate employee performance</p>
        </div>
        <Button>
          <Award className="h-4 w-4 mr-2" />
          Start Review
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Performance</p>
                <p className="text-3xl font-bold text-foreground">4.2</p>
                <p className="text-xs text-green-600 mt-1">Out of 5.0</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reviews Pending</p>
                <p className="text-3xl font-bold text-foreground">12</p>
                <p className="text-xs text-yellow-600 mt-1">Due this month</p>
              </div>
              <Users className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Top Performers</p>
                <p className="text-3xl font-bold text-foreground">28</p>
                <p className="text-xs text-blue-600 mt-1">Above 4.5 rating</p>
              </div>
              <Award className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Goals Met</p>
                <p className="text-3xl font-bold text-foreground">76%</p>
                <p className="text-xs text-green-600 mt-1">Q4 2024</p>
              </div>
              <Target className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Performance Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Sarah Johnson', score: 4.8, status: 'completed', date: '2024-01-15' },
              { name: 'Mike Chen', score: 4.2, status: 'in-progress', date: '2024-01-14' },
              { name: 'Anna Davis', score: 3.9, status: 'pending', date: '2024-01-10' },
              { name: 'David Wilson', score: 4.5, status: 'completed', date: '2024-01-08' }
            ].map((review, i) => (
              <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium">{review.name}</p>
                    <p className="text-sm text-muted-foreground">Reviewed on {review.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-foreground">{review.score}</span>
                  <Badge className={
                    review.status === 'completed' ? 'bg-green-100 text-green-800' :
                    review.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {review.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformancePage;