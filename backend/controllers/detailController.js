const pool = require('../database/db');

// Get all details
const getAllDetails = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM details ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Search details
const searchDetails = async (req, res) => {
  try {
    const searchText = req.query.q || '';
    
    if (!searchText.trim()) {
      return res.json([]);
    }

    // Search in title, tags, and description
    const query = `
      SELECT * FROM details
      WHERE 
        LOWER(title) LIKE LOWER($1)
        OR LOWER(tags) LIKE LOWER($1)
        OR LOWER(description) LIKE LOWER($1)
      ORDER BY id
    `;
    
    const searchPattern = `%${searchText}%`;
    const result = await pool.query(query, [searchPattern]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Suggest detail based on context
const suggestDetail = async (req, res) => {
  try {
    const { host_element, adjacent_element, exposure } = req.body;

    if (!host_element || !adjacent_element || !exposure) {
      return res.status(400).json({ 
        error: 'Missing required fields: host_element, adjacent_element, exposure' 
      });
    }

    // First, try exact match
    let query = `
      SELECT d.*, dur.id as rule_id
      FROM details d
      INNER JOIN detail_usage_rules dur ON d.id = dur.detail_id
      WHERE 
        LOWER(TRIM(dur.host_element)) = LOWER(TRIM($1))
        AND LOWER(TRIM(dur.adjacent_element)) = LOWER(TRIM($2))
        AND LOWER(TRIM(dur.exposure)) = LOWER(TRIM($3))
      LIMIT 1
    `;

    let result = await pool.query(query, [host_element, adjacent_element, exposure]);

    // If exact match found
    if (result.rows.length > 0) {
      const detail = result.rows[0];
      return res.json({
        detail: {
          id: detail.id,
          title: detail.title,
          category: detail.category,
          tags: detail.tags,
          description: detail.description
        },
        explanation: `This detail matches your requirements: ${host_element} with ${adjacent_element} in ${exposure} exposure. This is an exact match based on the usage rules.`
      });
    }

    // If no exact match, try partial matches (match any two fields)
    query = `
      SELECT d.*, dur.id as rule_id,
        CASE 
          WHEN LOWER(TRIM(dur.host_element)) = LOWER(TRIM($1)) AND LOWER(TRIM(dur.adjacent_element)) = LOWER(TRIM($2)) THEN 3
          WHEN LOWER(TRIM(dur.host_element)) = LOWER(TRIM($1)) AND LOWER(TRIM(dur.exposure)) = LOWER(TRIM($3)) THEN 2
          WHEN LOWER(TRIM(dur.adjacent_element)) = LOWER(TRIM($2)) AND LOWER(TRIM(dur.exposure)) = LOWER(TRIM($3)) THEN 2
          WHEN LOWER(TRIM(dur.host_element)) = LOWER(TRIM($1)) THEN 1
          WHEN LOWER(TRIM(dur.adjacent_element)) = LOWER(TRIM($2)) THEN 1
          WHEN LOWER(TRIM(dur.exposure)) = LOWER(TRIM($3)) THEN 1
          ELSE 0
        END as match_score
      FROM details d
      INNER JOIN detail_usage_rules dur ON d.id = dur.detail_id
      WHERE 
        LOWER(TRIM(dur.host_element)) = LOWER(TRIM($1))
        OR LOWER(TRIM(dur.adjacent_element)) = LOWER(TRIM($2))
        OR LOWER(TRIM(dur.exposure)) = LOWER(TRIM($3))
      ORDER BY match_score DESC, d.id
      LIMIT 1
    `;

    result = await pool.query(query, [host_element, adjacent_element, exposure]);

    if (result.rows.length > 0) {
      const detail = result.rows[0];
      const matchScore = detail.match_score;
      
      let explanation = '';
      if (matchScore >= 3) {
        explanation = `This detail matches your host element (${host_element}) and adjacent element (${adjacent_element}).`;
      } else if (matchScore === 2) {
        explanation = `This detail partially matches your requirements based on two criteria.`;
      } else {
        explanation = `This detail matches one of your criteria.`;
      }

      return res.json({
        detail: {
          id: detail.id,
          title: detail.title,
          category: detail.category,
          tags: detail.tags,
          description: detail.description
        },
        explanation: explanation
      });
    }

    // No match found
    res.json({
      detail: null,
      explanation: 'No matching detail found for the provided context. Please try different values for host element, adjacent element, or exposure.'
    });

  } catch (error) {
    console.error('Error suggesting detail:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllDetails,
  searchDetails,
  suggestDetail
};
