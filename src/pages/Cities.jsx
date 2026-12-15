
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "../service/api";

const cityData = [
  {
    name: "Bengaluru",
    state: "Karnataka",
    tagline: "India's Silicon Valley",
    description:
      "A major technology hub known for software development, startups, IT services and engineering talent.",
    areas: "Electronic City, Whitefield, Outer Ring Road",
    companies: "Infosys, Wipro, TCS",
    reason:
      "A strong technology ecosystem, experienced talent and a large network of IT companies.",
    image: "/cities/bengaluru.jpg"
  },
  {
    name: "Hyderabad",
    state: "Telangana",
    tagline: "Technology & Innovation Hub",
    description:
      "A leading destination for IT services, global capability centres, cloud, AI and software engineering.",
    areas: "HITEC City, Gachibowli, Madhapur",
    companies: "Microsoft, Google, Amazon",
    reason:
      "A growing technology ecosystem, modern office infrastructure and diverse career opportunities.",
    image: "/cities/hyderabad.jpg"
  },
  {
    name: "Pune",
    state: "Maharashtra",
    tagline: "IT & Engineering Destination",
    description:
      "Known for IT services, product engineering, education and a skilled technology workforce.",
    areas: "Hinjawadi, Kharadi, Magarpatta",
    companies: "Infosys, TCS, Wipro",
    reason:
      "A combination of educational institutions, engineering talent and established IT parks.",
    image: "/cities/pune.jpg"
  },
  {
    name: "Noida",
    state: "Uttar Pradesh",
    tagline: "North India's IT Hub",
    description:
      "An important technology and business destination with software, IT services and electronics companies.",
    areas: "Sector 62, Sector 63, Noida Expressway",
    companies: "HCLTech, Tech Mahindra, TCS",
    reason:
      "Its location in Delhi NCR, business infrastructure and growing technology industry.",
    image: "/cities/noida.jpg"
  },
  {
    name: "Chennai",
    state: "Tamil Nadu",
    tagline: "Technology & IT Services Centre",
    description:
      "A major business and technology centre with IT services, software development and engineering industries.",
    areas: "OMR, Taramani, Sholinganallur",
    companies: "TCS, Infosys, Cognizant",
    reason:
      "A strong engineering talent base and established IT and industrial ecosystem.",
    image: "/cities/chennai.jpg"
  },
  {
    name: "Mumbai",
    state: "Maharashtra",
    tagline: "Business & Technology Centre",
    description:
      "A major business destination with technology, fintech, banking and enterprise software operations.",
    areas: "Powai, Airoli, Navi Mumbai",
    companies: "TCS, Accenture, Capgemini",
    reason:
      "A large business ecosystem with opportunities across finance, technology and digital services.",
    image: "/cities/mumbai.jpg"
  }
];

function Cities() {
  const navigate = useNavigate();

  const {
    data: employees = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const response = await api.get("/users");
      return response.data;
    }
  });

  if (isLoading) return <h2>Loading Indian IT cities...</h2>;

  if (isError) return <h2>Unable to load employee data.</h2>;

  return (
    <div className="cities-page">

      <section className="cities-hero">
        <span className="section-label">
          WORKFORCE LOCATION INTELLIGENCE
        </span>

        <h1>Explore India's IT Cities</h1>

        <p>
          Discover India's major technology hubs, understand
          their IT ecosystems and explore where our workforce
          is located.
        </p>

        <div className="cities-hero-stats">
          <div>
            <strong>{cityData.length}</strong>
            <span>IT Cities</span>
          </div>

          <div>
            <strong>{employees.length}</strong>
            <span>Employee Records</span>
          </div>
        </div>
      </section>

      <section className="cities-intro">
        <span className="section-label">INDIA TECHNOLOGY MAP</span>
        <h2>Technology Hubs & Workforce Distribution</h2>
        <p>
          Explore the locations that create opportunities
          for technology professionals and businesses.
        </p>
      </section>

      <div className="cities-grid">
        {cityData.map((city) => {
          const employeeCount = employees.filter(
            (employee) =>
              employee.address?.city?.toLowerCase() ===
              city.name.toLowerCase()
          ).length;

          return (
            <article
              className="city-card"
              key={city.name}
              onClick={() =>
                navigate(`/city/${encodeURIComponent(city.name)}`)
              }
            >
              <div className="city-image">
                <img
                  src={city.image}
                  alt={`${city.name}, India`}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <span className="city-image-label">
                  INDIA IT HUB
                </span>
              </div>

              <div className="city-card-content">
                <span className="city-state">
                  {city.state}
                </span>

                <h2>{city.name}</h2>

                <h4>{city.tagline}</h4>

                <p>{city.description}</p>

                <div className="city-card-info">
                  <span>Major IT Areas</span>
                  <strong>{city.areas}</strong>
                </div>

                <div className="city-card-info">
                  <span>Companies</span>
                  <strong>{city.companies}</strong>
                </div>

                <div className="city-employee-count">
                  <span>Employees in this project</span>
                  <strong>{employeeCount}</strong>
                </div>

                <button type="button">
                  Explore City <span>→</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="cities-purpose">
        <span className="section-label">WHY THIS MODULE?</span>
        <h2>Connecting Employees with Their Locations</h2>

        <p>
          City-based workforce data helps organisations
          understand employee distribution, identify
          regional talent and explore where their teams
          are located.
        </p>
      </section>

    </div>
  );
}

export default Cities;
