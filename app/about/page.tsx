import React from "react";

// Types
interface Destination {
  id: string;
  title: string;
  description: string;
  image: string;
  rating?: number;
}

interface Activity {
  id: string;
  title: string;
  image: string;
  category: string;
}

interface Story {
  id: string;
  title: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  category: string;
}

// Reusable Components
const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = "", onClick }) => (
  <div
    className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105 ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

const Badge: React.FC<{
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}> = ({ children, variant = "primary", className = "" }) => (
  <span
    className={`px-3 py-1 rounded-full text-sm font-medium ${
      variant === "primary"
        ? "bg-blue-100 text-blue-800"
        : "bg-gray-100 text-gray-800"
    } ${className}`}
  >
    {children}
  </span>
);

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center space-x-1">
    {[...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-yellow-400" : "text-gray-300"
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const DestinationCard: React.FC<{ destination: Destination }> = ({
  destination,
}) => (
  <Card className="group">
    <div className="relative h-48 overflow-hidden">
      <img
        src={destination.image}
        alt={destination.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      <div className="absolute bottom-4 left-4 text-white">
        <h3 className="text-lg font-semibold">{destination.title}</h3>
        {destination.rating && <StarRating rating={destination.rating} />}
      </div>
    </div>
  </Card>
);

const ActivityCard: React.FC<{ activity: Activity }> = ({ activity }) => (
  <Card className="group relative h-32 sm:h-40">
    <img
      src={activity.image}
      alt={activity.title}
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
    <div className="absolute bottom-3 left-3">
      <Badge variant="secondary" className="mb-2 text-xs">
        {activity.category}
      </Badge>
      <h3 className="text-white font-semibold text-sm sm:text-base">
        {activity.title}
      </h3>
    </div>
  </Card>
);

const StoryCard: React.FC<{ story: Story }> = ({ story }) => (
  <Card>
    <div className="h-48 overflow-hidden">
      <img
        src={story.image}
        alt={story.title}
        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
      />
    </div>
    <div className="p-4">
      <Badge className="mb-3">{story.category}</Badge>
      <h3 className="text-lg font-semibold mb-2 line-clamp-2">{story.title}</h3>
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>By {story.author}</span>
        <span>{story.readTime}</span>
      </div>
      <p className="text-sm text-gray-500 mt-1">{story.date}</p>
    </div>
  </Card>
);

const Section: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, children, className = "" }) => (
  <section className={`py-12 ${className}`}>
    <div className="text-center mb-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
      {subtitle && (
        <p className="text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
      )}
    </div>
    {children}
  </section>
);

// Main Component
const TravelWebsite: React.FC = () => {
  // Sample data
  const destinations: Destination[] = [
    {
      id: "1",
      title: "Mountain Vista",
      description: "Breathtaking mountain views",
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
      rating: 5,
    },
    {
      id: "2",
      title: "Ocean Paradise",
      description: "Crystal clear waters",
      image:
        "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop",
      rating: 4,
    },
    {
      id: "3",
      title: "Desert Oasis",
      description: "Golden sand dunes",
      image:
        "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=400&h=300&fit=crop",
      rating: 5,
    },
    {
      id: "4",
      title: "Forest Retreat",
      description: "Peaceful woodland escape",
      image:
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
      rating: 4,
    },
  ];

  const activities: Activity[] = [
    {
      id: "1",
      title: "Balloon Rides",
      category: "Adventure",
      image:
        "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=400&h=300&fit=crop",
    },
    {
      id: "2",
      title: "Parasail",
      category: "Water Sports",
      image:
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop",
    },
    {
      id: "3",
      title: "Hiking",
      category: "Nature",
      image:
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop",
    },
    {
      id: "4",
      title: "Boating",
      category: "Water Sports",
      image:
        "https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=400&h=300&fit=crop",
    },
    {
      id: "5",
      title: "Safari",
      category: "Wildlife",
      image:
        "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=400&h=300&fit=crop",
    },
    {
      id: "6",
      title: "River Rafting",
      category: "Adventure",
      image:
        "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&h=300&fit=crop",
    },
  ];

  const stories: Story[] = [
    {
      id: "1",
      title: "The Golden Sands Of Florida And Orlando",
      author: "John Smith",
      date: "Dec 1, 2024",
      readTime: "5 min read",
      category: "Travel Guide",
      image:
        "https://images.unsplash.com/photo-1502780402662-acc01917ef4f?w=400&h=300&fit=crop",
    },
    {
      id: "2",
      title: "The Golden Sands Of Florida And Orlando",
      author: "Alice Brown",
      date: "Nov 28, 2024",
      readTime: "7 min read",
      category: "Adventure",
      image:
        "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop",
    },
    {
      id: "3",
      title: "The Golden Sands Of Florida And Orlando",
      author: "Mike Johnson",
      date: "Nov 25, 2024",
      readTime: "4 min read",
      category: "Culture",
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    },
    {
      id: "4",
      title: "The Golden Sands Of Florida And Orlando",
      author: "Sarah Davis",
      date: "Nov 22, 2024",
      readTime: "6 min read",
      category: "Photography",
      image:
        "https://images.unsplash.com/photo-1418065460487-3861968819dc?w=400&h=300&fit=crop",
    },
    {
      id: "5",
      title: "The Golden Sands Of Florida And Orlando",
      author: "Tom Wilson",
      date: "Nov 20, 2024",
      readTime: "8 min read",
      category: "Travel Tips",
      image:
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
    },
    {
      id: "6",
      title: "The Golden Sands Of Florida And Orlando",
      author: "Emma Taylor",
      date: "Nov 18, 2024",
      readTime: "3 min read",
      category: "Food & Drink",
      image:
        "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Destinations Section */}
        <Section
          title="Destinations"
          subtitle="A list of the top 75 beautiful places across the world that you should definitely visit at least once before you die."
        >
          <div className="flex justify-center mb-6">
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors">
              View More
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
          </div>
        </Section>

        {/* Activities Section */}
        <Section title="Exciting Activities">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        </Section>

        {/* Stories Section */}
        <Section
          title="Stories with Us"
          subtitle="Try this one for a different journey with us."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center space-x-2">
            {[1, 2, 3, "..."].map((page, index) => (
              <button
                key={index}
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                  page === 1
                    ? "bg-blue-500 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </Section>

        {/* CTA Section */}
        <Section
          title="Make it happen"
          className="bg-white rounded-2xl mx-4 sm:mx-0"
        >
          <div className="flex flex-col lg:flex-row items-center gap-8 px-6 lg:px-12">
            <div className="flex-1">
              <img
                src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=400&fit=crop"
                alt="Adventure"
                className="w-full h-64 lg:h-80 object-cover rounded-lg"
              />
            </div>
            <div className="flex-1 text-center lg:text-left">
              <p className="text-gray-600 mb-6 leading-relaxed">
                There are real opportunities for companies that have even a
                little bit of game towards what they want from their leaders. If
                it is what they dream, they will have a great time.
              </p>
              <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg transition-colors font-medium">
                View More
              </button>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default TravelWebsite;
