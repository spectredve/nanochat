/**
 * Scope Router - Local vs Network-Wide Decision Routing
 *
 * Implements intelligent routing for RAN optimization decisions,
 * determining whether changes should be applied locally (cell/site)
 * or generalized to network-wide parameters using semantic routing
 * and impact analysis.
 */

import { DECISION_SCOPE } from '../cognitive/decision-engine.js';

/**
 * Routing Modes
 */
export const ROUTING_MODES = {
  AUTOMATIC: 'automatic',      // AI decides the scope
  LOCAL_FIRST: 'local_first',  // Prefer local changes
  NETWORK_FIRST: 'network_first', // Prefer generalization
  MANUAL: 'manual'             // Require explicit scope
};

/**
 * Impact Categories for routing decisions
 */
export const IMPACT_CATEGORIES = {
  COVERAGE: 'coverage',
  CAPACITY: 'capacity',
  QUALITY: 'quality',
  MOBILITY: 'mobility',
  INTERFERENCE: 'interference'
};

/**
 * Scope Definition with characteristics
 */
class ScopeDefinition {
  constructor(config) {
    this.scope = config.scope;
    this.name = config.name;
    this.description = config.description;
    this.typicalSize = config.typicalSize;
    this.approvalRequired = config.approvalRequired || false;
    this.rollbackTime = config.rollbackTime || '5min';
    this.riskLevel = config.riskLevel || 'low';
    this.generalizationPotential = config.generalizationPotential || 0;
  }
}

/**
 * Scope Definitions for RAN network hierarchy
 */
const SCOPE_DEFINITIONS = {
  [DECISION_SCOPE.CELL]: new ScopeDefinition({
    scope: DECISION_SCOPE.CELL,
    name: 'Cell Level',
    description: 'Individual cell optimization',
    typicalSize: 1,
    approvalRequired: false,
    rollbackTime: '1min',
    riskLevel: 'low',
    generalizationPotential: 0.1
  }),
  [DECISION_SCOPE.SITE]: new ScopeDefinition({
    scope: DECISION_SCOPE.SITE,
    name: 'Site Level',
    description: 'All cells on a single site',
    typicalSize: 3,
    approvalRequired: false,
    rollbackTime: '5min',
    riskLevel: 'low',
    generalizationPotential: 0.3
  }),
  [DECISION_SCOPE.CLUSTER]: new ScopeDefinition({
    scope: DECISION_SCOPE.CLUSTER,
    name: 'Cluster Level',
    description: 'Group of neighboring sites',
    typicalSize: 20,
    approvalRequired: true,
    rollbackTime: '15min',
    riskLevel: 'medium',
    generalizationPotential: 0.5
  }),
  [DECISION_SCOPE.REGION]: new ScopeDefinition({
    scope: DECISION_SCOPE.REGION,
    name: 'Region Level',
    description: 'Geographic region or market',
    typicalSize: 200,
    approvalRequired: true,
    rollbackTime: '30min',
    riskLevel: 'high',
    generalizationPotential: 0.7
  }),
  [DECISION_SCOPE.NETWORK]: new ScopeDefinition({
    scope: DECISION_SCOPE.NETWORK,
    name: 'Network Level',
    description: 'Entire network parameter change',
    typicalSize: 1000,
    approvalRequired: true,
    rollbackTime: '60min',
    riskLevel: 'critical',
    generalizationPotential: 1.0
  })
};

/**
 * Routing Decision - Result of scope routing
 */
class RoutingDecision {
  constructor(config) {
    this.id = config.id || `route_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.recommendedScope = config.recommendedScope;
    this.alternativeScopes = config.alternativeScopes || [];
    this.confidence = config.confidence || 0.5;
    this.reasoning = config.reasoning || [];
    this.factors = config.factors || {};
    this.approvalRequired = config.approvalRequired || false;
    this.generalizationScore = config.generalizationScore || 0;
    this.localOptimalityScore = config.localOptimalityScore || 0;
    this.timestamp = Date.now();
  }
}

/**
 * Pattern Detector - Identifies patterns suitable for generalization
 */
class PatternDetector {
  constructor() {
    this.patterns = new Map();
    this.detectionThreshold = 0.6;
  }

  /**
   * Detect if similar changes are occurring across multiple entities
   */
  detectPattern(optimizations, networkState) {
    const patterns = [];

    // Group optimizations by parameter
    const byParameter = this._groupByParameter(optimizations);

    for (const [parameter, opts] of byParameter) {
      // Check for similar value changes
      const valuePattern = this._detectValuePattern(opts);
      if (valuePattern.score > this.detectionThreshold) {
        patterns.push({
          type: 'value_convergence',
          parameter: parameter,
          pattern: valuePattern,
          affectedEntities: opts.map(o => o.affectedEntities).flat(),
          generalizationCandidate: true
        });
      }

      // Check for geographic clustering
      const geoPattern = this._detectGeographicPattern(opts, networkState);
      if (geoPattern.score > this.detectionThreshold) {
        patterns.push({
          type: 'geographic_cluster',
          parameter: parameter,
          pattern: geoPattern,
          affectedEntities: opts.map(o => o.affectedEntities).flat(),
          generalizationCandidate: true
        });
      }

      // Check for temporal pattern (similar changes over time)
      const temporalPattern = this._detectTemporalPattern(parameter);
      if (temporalPattern.score > this.detectionThreshold) {
        patterns.push({
          type: 'temporal_recurrence',
          parameter: parameter,
          pattern: temporalPattern,
          generalizationCandidate: true
        });
      }
    }

    return patterns;
  }

  _groupByParameter(optimizations) {
    const grouped = new Map();
    for (const opt of optimizations) {
      if (!grouped.has(opt.parameter)) {
        grouped.set(opt.parameter, []);
      }
      grouped.get(opt.parameter).push(opt);
    }
    return grouped;
  }

  _detectValuePattern(optimizations) {
    if (optimizations.length < 2) return { score: 0 };

    const recommendedValues = optimizations.map(o => o.recommendedValue);
    const mean = recommendedValues.reduce((a, b) => a + b, 0) / recommendedValues.length;
    const variance = recommendedValues.reduce((sum, v) =>
      sum + Math.pow(v - mean, 2), 0) / recommendedValues.length;
    const stdDev = Math.sqrt(variance);

    // Low variance means similar values
    const normalizedStdDev = stdDev / (Math.abs(mean) || 1);
    const score = Math.max(0, 1 - normalizedStdDev);

    return {
      score: score,
      mean: mean,
      stdDev: stdDev,
      count: optimizations.length
    };
  }

  _detectGeographicPattern(optimizations, networkState) {
    // Check if affected entities are geographically close
    const entities = optimizations.flatMap(o => o.affectedEntities);
    const uniqueEntities = [...new Set(entities)];

    if (uniqueEntities.length < 2) return { score: 0 };

    // Simplified: Check if entities share site/cluster
    const entityData = networkState.entities?.filter(e =>
      uniqueEntities.includes(e.id)) || [];

    const clusters = new Set(entityData.map(e => e.cluster || e.site));
    const clusteringScore = 1 - (clusters.size / uniqueEntities.length);

    return {
      score: clusteringScore,
      clusters: [...clusters],
      entityCount: uniqueEntities.length
    };
  }

  _detectTemporalPattern(parameter) {
    const history = this.patterns.get(parameter) || [];
    if (history.length < 3) return { score: 0 };

    // Check recurrence within last 7 days
    const recentCount = history.filter(h =>
      Date.now() - h.timestamp < 7 * 24 * 60 * 60 * 1000).length;

    return {
      score: Math.min(1, recentCount / 5),
      occurrences: recentCount,
      period: '7d'
    };
  }

  /**
   * Record pattern for learning
   */
  recordPattern(parameter, pattern) {
    if (!this.patterns.has(parameter)) {
      this.patterns.set(parameter, []);
    }
    this.patterns.get(parameter).push({
      ...pattern,
      timestamp: Date.now()
    });

    // Keep only last 100 patterns per parameter
    const list = this.patterns.get(parameter);
    if (list.length > 100) {
      this.patterns.set(parameter, list.slice(-100));
    }
  }
}

/**
 * Scope Router - Main routing engine
 */
export class ScopeRouter {
  constructor(config = {}) {
    this.config = {
      mode: config.mode || ROUTING_MODES.AUTOMATIC,
      localThreshold: config.localThreshold || 0.3,
      networkThreshold: config.networkThreshold || 0.7,
      generalizationMinEntities: config.generalizationMinEntities || 5,
      generalizationMinConfidence: config.generalizationMinConfidence || 0.8,
      ...config
    };

    this.scopeDefinitions = SCOPE_DEFINITIONS;
    this.patternDetector = new PatternDetector();
    this.routingHistory = [];
  }

  /**
   * Route optimization decision to appropriate scope
   */
  async route(optimization, networkState, context = {}) {
    // Extract routing factors
    const factors = await this._extractRoutingFactors(optimization, networkState, context);

    // Calculate scope scores
    const scores = this._calculateScopeScores(factors);

    // Determine recommended scope
    const recommended = this._determineRecommendedScope(scores, factors);

    // Create routing decision
    const decision = new RoutingDecision({
      recommendedScope: recommended.scope,
      alternativeScopes: recommended.alternatives,
      confidence: recommended.confidence,
      reasoning: recommended.reasoning,
      factors: factors,
      approvalRequired: SCOPE_DEFINITIONS[recommended.scope]?.approvalRequired || false,
      generalizationScore: factors.generalizationScore,
      localOptimalityScore: factors.localOptimalityScore
    });

    // Record for learning
    this._recordRouting(decision, optimization);

    return decision;
  }

  /**
   * Route multiple optimizations and identify generalization opportunities
   */
  async routeBatch(optimizations, networkState, context = {}) {
    const decisions = [];
    const generalizationCandidates = [];

    // Route each optimization individually
    for (const opt of optimizations) {
      const decision = await this.route(opt, networkState, context);
      decisions.push({
        optimization: opt,
        routing: decision
      });
    }

    // Detect patterns for potential generalization
    const patterns = this.patternDetector.detectPattern(optimizations, networkState);

    for (const pattern of patterns) {
      if (pattern.generalizationCandidate) {
        generalizationCandidates.push({
          pattern: pattern,
          affectedOptimizations: decisions.filter(d =>
            d.optimization.parameter === pattern.parameter
          ),
          suggestedScope: this._suggestGeneralizationScope(pattern, networkState)
        });
      }
    }

    return {
      individualDecisions: decisions,
      generalizationCandidates: generalizationCandidates,
      summary: this._createBatchSummary(decisions, generalizationCandidates)
    };
  }

  /**
   * Extract routing factors from optimization and network state
   */
  async _extractRoutingFactors(optimization, networkState, context) {
    const affectedCount = optimization.affectedEntities?.length || 1;
    const totalEntities = networkState.entities?.length || 1;
    const affectedRatio = affectedCount / totalEntities;

    // Calculate generalization potential
    const generalizationScore = this._calculateGeneralizationScore(
      optimization, networkState, context);

    // Calculate local optimality (how well does local change solve the problem)
    const localOptimalityScore = this._calculateLocalOptimalityScore(
      optimization, networkState);

    // Impact analysis
    const impactAnalysis = this._analyzeImpact(optimization, networkState);

    return {
      affectedCount,
      totalEntities,
      affectedRatio,
      generalizationScore,
      localOptimalityScore,
      impactAnalysis,
      parameterCategory: optimization.category,
      confidence: optimization.confidence || 0.5,
      riskLevel: optimization.riskAssessment?.level || 'low',
      changeDirection: optimization.change > 0 ? 'increase' : 'decrease',
      changeMagnitude: Math.abs(optimization.changePercent || 0)
    };
  }

  /**
   * Calculate generalization score
   */
  _calculateGeneralizationScore(optimization, networkState, context) {
    let score = 0;

    // Check if similar entities have similar issues
    const similarEntities = this._findSimilarEntities(
      optimization.affectedEntities, networkState);

    if (similarEntities.length > this.config.generalizationMinEntities) {
      score += 0.3;
    }

    // Check if parameter change is a common best practice
    if (this._isCommonBestPractice(optimization.parameter, optimization.recommendedValue)) {
      score += 0.3;
    }

    // Check historical success with generalization
    const historicalSuccess = this._getGeneralizationSuccessRate(optimization.parameter);
    score += historicalSuccess * 0.2;

    // Check pattern detection
    const existingPatterns = this.patternDetector.patterns.get(optimization.parameter) || [];
    if (existingPatterns.length > 3) {
      score += 0.2;
    }

    return Math.min(1, score);
  }

  /**
   * Calculate local optimality score
   */
  _calculateLocalOptimalityScore(optimization, networkState) {
    let score = 0.5; // Base score

    // High confidence optimization suggests local solution is good
    if (optimization.confidence > 0.8) {
      score += 0.2;
    }

    // Low risk suggests safe for local application
    if (optimization.riskAssessment?.level === 'low') {
      score += 0.15;
    }

    // Check if problem is truly local (not affecting neighbors)
    const neighbors = this._getNeighborEntities(
      optimization.affectedEntities, networkState);

    const neighborIssues = neighbors.filter(n =>
      this._hasSimilarIssue(n, optimization)).length;

    if (neighborIssues === 0) {
      score += 0.15; // Truly local problem
    } else {
      score -= neighborIssues * 0.1; // Issue spreading suggests generalization
    }

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Analyze potential impact of the optimization
   */
  _analyzeImpact(optimization, networkState) {
    const impact = {
      categories: [],
      affectedKpis: [],
      rippleEffect: 0
    };

    // Determine impact categories
    const kpiImpact = optimization.expectedImpact || {};
    for (const [kpi, change] of Object.entries(kpiImpact)) {
      impact.affectedKpis.push({
        kpi,
        expectedChange: change.estimatedChange || 0
      });

      // Map KPI to category
      if (['rsrp', 'rsrq', 'coverage'].some(k => kpi.includes(k))) {
        impact.categories.push(IMPACT_CATEGORIES.COVERAGE);
      }
      if (['throughput', 'capacity', 'prb'].some(k => kpi.includes(k))) {
        impact.categories.push(IMPACT_CATEGORIES.CAPACITY);
      }
      if (['latency', 'drop', 'quality'].some(k => kpi.includes(k))) {
        impact.categories.push(IMPACT_CATEGORIES.QUALITY);
      }
      if (['handover', 'mobility'].some(k => kpi.includes(k))) {
        impact.categories.push(IMPACT_CATEGORIES.MOBILITY);
      }
      if (['interference', 'sinr'].some(k => kpi.includes(k))) {
        impact.categories.push(IMPACT_CATEGORIES.INTERFERENCE);
      }
    }

    impact.categories = [...new Set(impact.categories)];

    // Calculate ripple effect (how much this affects neighbors)
    impact.rippleEffect = this._calculateRippleEffect(optimization, networkState);

    return impact;
  }

  /**
   * Calculate scope scores for all scopes
   */
  _calculateScopeScores(factors) {
    const scores = {};

    for (const [scope, definition] of Object.entries(this.scopeDefinitions)) {
      let score = 0;

      // Affected ratio alignment
      const expectedRatio = definition.typicalSize / factors.totalEntities;
      const ratioAlignment = 1 - Math.abs(factors.affectedRatio - expectedRatio);
      score += ratioAlignment * 0.3;

      // Generalization potential alignment
      score += Math.abs(factors.generalizationScore - definition.generalizationPotential) < 0.3
        ? 0.25 : 0;

      // Risk level alignment
      const riskPenalty = {
        low: { low: 0, medium: 0.1, high: 0.2 },
        medium: { low: 0.05, medium: 0, high: 0.1 },
        high: { low: 0.1, medium: 0.05, high: 0 }
      };
      score -= riskPenalty[factors.riskLevel]?.[definition.riskLevel] || 0.1;

      // Mode preference
      if (this.config.mode === ROUTING_MODES.LOCAL_FIRST && scope === DECISION_SCOPE.CELL) {
        score += 0.2;
      }
      if (this.config.mode === ROUTING_MODES.NETWORK_FIRST && scope === DECISION_SCOPE.NETWORK) {
        score += 0.2;
      }

      scores[scope] = Math.max(0, Math.min(1, score));
    }

    return scores;
  }

  /**
   * Determine recommended scope from scores
   */
  _determineRecommendedScope(scores, factors) {
    // Sort scopes by score
    const sorted = Object.entries(scores)
      .sort((a, b) => b[1] - a[1]);

    const recommended = sorted[0];
    const alternatives = sorted.slice(1, 3);

    // Generate reasoning
    const reasoning = [];

    if (factors.affectedRatio > 0.5) {
      reasoning.push('Large portion of network affected suggests broader scope');
    }
    if (factors.generalizationScore > 0.7) {
      reasoning.push('High generalization potential detected');
    }
    if (factors.localOptimalityScore > 0.8) {
      reasoning.push('Local optimization appears sufficient');
    }
    if (factors.impactAnalysis.rippleEffect > 0.5) {
      reasoning.push('Significant ripple effect expected');
    }

    return {
      scope: recommended[0],
      confidence: recommended[1],
      alternatives: alternatives.map(([scope, score]) => ({ scope, score })),
      reasoning
    };
  }

  /**
   * Suggest generalization scope for a pattern
   */
  _suggestGeneralizationScope(pattern, networkState) {
    const entityCount = pattern.affectedEntities?.length || 0;
    const totalEntities = networkState.entities?.length || 1;
    const ratio = entityCount / totalEntities;

    if (ratio >= 0.5) return DECISION_SCOPE.NETWORK;
    if (ratio >= 0.3) return DECISION_SCOPE.REGION;
    if (ratio >= 0.1) return DECISION_SCOPE.CLUSTER;
    return DECISION_SCOPE.SITE;
  }

  // Helper methods
  _findSimilarEntities(affectedIds, networkState) {
    return networkState.entities?.filter(e =>
      !affectedIds.includes(e.id) &&
      e.type === networkState.entities?.find(ae => affectedIds.includes(ae.id))?.type
    ) || [];
  }

  _isCommonBestPractice(parameter, value) {
    const bestPractices = {
      a3Offset: { min: 2, max: 4 },
      hysteresis: { min: 1, max: 3 },
      timeToTrigger: { min: 160, max: 480 }
    };

    const bp = bestPractices[parameter];
    return bp && value >= bp.min && value <= bp.max;
  }

  _getGeneralizationSuccessRate(parameter) {
    const relevant = this.routingHistory.filter(h =>
      h.parameter === parameter &&
      h.scope !== DECISION_SCOPE.CELL &&
      h.outcome !== undefined
    );

    if (relevant.length === 0) return 0.5;
    return relevant.filter(h => h.outcome?.success).length / relevant.length;
  }

  _getNeighborEntities(entityIds, networkState) {
    // Get entities that share site/cluster with affected entities
    const affected = networkState.entities?.filter(e => entityIds.includes(e.id)) || [];
    const affectedSites = [...new Set(affected.map(e => e.site))];

    return networkState.entities?.filter(e =>
      affectedSites.includes(e.site) && !entityIds.includes(e.id)
    ) || [];
  }

  _hasSimilarIssue(entity, optimization) {
    // Check if entity has similar KPI degradation
    const entityKpis = entity.kpis || {};
    const optKpis = optimization.expectedImpact || {};

    for (const kpi of Object.keys(optKpis)) {
      if (entityKpis[kpi] < 70) return true; // Degraded
    }
    return false;
  }

  _calculateRippleEffect(optimization, networkState) {
    const neighbors = this._getNeighborEntities(
      optimization.affectedEntities, networkState);

    const affectedNeighbors = neighbors.filter(n =>
      this._hasSimilarIssue(n, optimization)).length;

    return Math.min(1, affectedNeighbors / (neighbors.length || 1));
  }

  _recordRouting(decision, optimization) {
    this.routingHistory.push({
      timestamp: Date.now(),
      parameter: optimization.parameter,
      scope: decision.recommendedScope,
      confidence: decision.confidence,
      outcome: undefined // Will be updated later
    });

    // Keep history manageable
    if (this.routingHistory.length > 1000) {
      this.routingHistory = this.routingHistory.slice(-500);
    }
  }

  _createBatchSummary(decisions, generalizationCandidates) {
    const scopeCounts = {};
    for (const d of decisions) {
      const scope = d.routing.recommendedScope;
      scopeCounts[scope] = (scopeCounts[scope] || 0) + 1;
    }

    return {
      totalOptimizations: decisions.length,
      scopeDistribution: scopeCounts,
      generalizationOpportunities: generalizationCandidates.length,
      avgConfidence: decisions.reduce((sum, d) =>
        sum + d.routing.confidence, 0) / decisions.length
    };
  }

  /**
   * Get routing statistics
   */
  getStats() {
    const scopeCounts = {};
    for (const h of this.routingHistory) {
      scopeCounts[h.scope] = (scopeCounts[h.scope] || 0) + 1;
    }

    return {
      totalRoutings: this.routingHistory.length,
      scopeDistribution: scopeCounts,
      patterns: this.patternDetector.patterns.size,
      config: this.config
    };
  }
}

// Export default
export default ScopeRouter;
